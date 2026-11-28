-- Eternal Armor · Migración 3: funciones atómicas
-- Una función de PostgreSQL se ejecuta dentro de UNA transacción: si algo falla, no queda nada a medias.
-- Solo el rol service_role (la API) puede ejecutarlas.

/*
  crear_pedido(cliente, items)
  - cliente: {"nombre","email","telefono","ciudad","direccion"} (ya validado por la API)
  - items:   [{"varianteId": "12", "cantidad": 2}, ...]
  1. Bloquea las variantes pedidas (FOR UPDATE) para que dos compras no vendan la misma unidad.
  2. Verifica que existan, estén activas y tengan stock; si no, lanza error y no guarda nada.
  3. Calcula subtotal, envío y total con los precios VIGENTES de la base de datos.
  4. Inserta el pedido y sus artículos y descuenta el stock.
*/
create function public.crear_pedido(p_cliente jsonb, p_items jsonb)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  v_item       record;
  v_faltantes  jsonb := '[]'::jsonb;
  v_subtotal   integer := 0;
  v_envio      integer;
  v_pedido     public.orders;
begin
  if jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items) = 0 then
    raise exception using errcode = 'P0001', message = 'SIN_ARTICULOS';
  end if;

  -- Tabla temporal con los artículos agrupados por variante (si llegan repetidos, se suman)
  drop table if exists pg_temp._items;
  create temporary table _items on commit drop as
  select (e ->> 'varianteId')::bigint as variant_id,
         sum((e ->> 'cantidad')::integer)::integer as cantidad
  from jsonb_array_elements(p_items) as e
  group by 1;

  -- Bloquea las filas de stock en orden de id (siempre el mismo orden evita interbloqueos).
  -- Otra compra de la misma variante espera aquí hasta que esta transacción termine.
  perform 1
  from public.product_variants v
  where v.id in (select variant_id from pg_temp._items)
  order by v.id
  for update;

  for v_item in
    select i.variant_id, i.cantidad, v.id as encontrada, v.stock, p.precio, p.activo
    from pg_temp._items i
    left join public.product_variants v on v.id = i.variant_id
    left join public.products p on p.id = v.product_id
    order by i.variant_id
  loop
    if v_item.encontrada is null or not v_item.activo then
      raise exception using errcode = 'P0001', message = 'VARIANTE_NO_DISPONIBLE', detail = v_item.variant_id::text;
    end if;
    if v_item.cantidad < 1 or v_item.cantidad > 99 then
      raise exception using errcode = 'P0001', message = 'CANTIDAD_INVALIDA', detail = v_item.variant_id::text;
    end if;
    if v_item.stock < v_item.cantidad then
      v_faltantes := v_faltantes || jsonb_build_object(
        'varianteId', v_item.variant_id::text,
        'solicitado', v_item.cantidad,
        'disponible', v_item.stock
      );
    end if;
    v_subtotal := v_subtotal + v_item.precio * v_item.cantidad;
  end loop;

  if jsonb_array_length(v_faltantes) > 0 then
    raise exception using errcode = 'P0001', message = 'STOCK_INSUFICIENTE', detail = v_faltantes::text;
  end if;

  -- Misma regla de envío que la API: gratis desde $200.000
  v_envio := case when v_subtotal >= 200000 then 0 else 12000 end;

  insert into public.orders (cliente_nombre, cliente_email, cliente_telefono, ciudad, direccion, subtotal, envio, total)
  values (
    p_cliente ->> 'nombre', p_cliente ->> 'email', p_cliente ->> 'telefono',
    p_cliente ->> 'ciudad', p_cliente ->> 'direccion',
    v_subtotal, v_envio, v_subtotal + v_envio
  )
  returning * into v_pedido;

  update public.orders
  set numero = 'EA-' || to_char(v_pedido.creado_en at time zone 'America/Bogota', 'YYYYMMDD') || '-' || lpad(v_pedido.id::text, 6, '0')
  where id = v_pedido.id
  returning * into v_pedido;

  insert into public.order_items (order_id, variant_id, product_id, nombre_producto, color, talla, cantidad, precio_unitario)
  select v_pedido.id, v.id, p.id, p.nombre, v.color, v.talla, i.cantidad, p.precio
  from pg_temp._items i
  join public.product_variants v on v.id = i.variant_id
  join public.products p on p.id = v.product_id;

  update public.product_variants v
  set stock = v.stock - i.cantidad
  from pg_temp._items i
  where v.id = i.variant_id;

  return jsonb_build_object(
    'id', v_pedido.id,
    'numero', v_pedido.numero,
    'subtotal', v_pedido.subtotal,
    'envio', v_pedido.envio,
    'total', v_pedido.total,
    'creadoEn', v_pedido.creado_en,
    'items', (
      select jsonb_agg(jsonb_build_object(
        'productoId', oi.product_id,
        'varianteId', oi.variant_id::text,
        'nombre', oi.nombre_producto,
        'color', oi.color,
        'talla', oi.talla,
        'cantidad', oi.cantidad,
        'precioUnitario', oi.precio_unitario
      ) order by oi.id)
      from public.order_items oi
      where oi.order_id = v_pedido.id
    )
  );
end;
$$;

/*
  guardar_producto(id, datos)
  Crea (id = null) o reemplaza un producto y sus variantes en una sola transacción.
  - Las variantes enviadas se insertan o actualizan (por color + talla).
  - Las que ya no vienen: se borran si nunca se vendieron; si tienen pedidos, quedan con stock 0
    para conservar el historial.
*/
create function public.guardar_producto(p_id bigint, p_datos jsonb)
returns bigint
language plpgsql
set search_path = ''
as $$
declare
  v_id bigint := p_id;
begin
  if v_id is null then
    insert into public.products (slug, nombre, descripcion, precio, corte, estampado, nuevo, destacado, activo)
    values (
      p_datos ->> 'slug', p_datos ->> 'nombre', coalesce(p_datos ->> 'descripcion', ''),
      (p_datos ->> 'precio')::integer, p_datos ->> 'corte', p_datos ->> 'estampado',
      coalesce((p_datos ->> 'nuevo')::boolean, false), (p_datos ->> 'destacado')::smallint,
      coalesce((p_datos ->> 'activo')::boolean, true)
    )
    returning id into v_id;
  else
    update public.products set
      slug = p_datos ->> 'slug',
      nombre = p_datos ->> 'nombre',
      descripcion = coalesce(p_datos ->> 'descripcion', ''),
      precio = (p_datos ->> 'precio')::integer,
      corte = p_datos ->> 'corte',
      estampado = p_datos ->> 'estampado',
      nuevo = coalesce((p_datos ->> 'nuevo')::boolean, false),
      destacado = (p_datos ->> 'destacado')::smallint,
      activo = coalesce((p_datos ->> 'activo')::boolean, true)
    where id = v_id;
    if not found then
      raise exception using errcode = 'P0001', message = 'NO_ENCONTRADO';
    end if;
  end if;

  insert into public.product_variants (product_id, color, talla, stock)
  select v_id, e ->> 'color', e ->> 'talla', (e ->> 'stock')::integer
  from jsonb_array_elements(p_datos -> 'variantes') as e
  on conflict (product_id, color, talla) do update set stock = excluded.stock;

  -- Variantes que ya no se ofrecen
  delete from public.product_variants v
  where v.product_id = v_id
    and not exists (
      select 1 from jsonb_array_elements(p_datos -> 'variantes') e
      where e ->> 'color' = v.color and e ->> 'talla' = v.talla
    )
    and not exists (select 1 from public.order_items oi where oi.variant_id = v.id);

  update public.product_variants v
  set stock = 0
  where v.product_id = v_id
    and not exists (
      select 1 from jsonb_array_elements(p_datos -> 'variantes') e
      where e ->> 'color' = v.color and e ->> 'talla' = v.talla
    );

  return v_id;
end;
$$;

-- Solo la API (service_role) puede ejecutar estas funciones
revoke execute on function public.crear_pedido(jsonb, jsonb) from public, anon, authenticated;
revoke execute on function public.guardar_producto(bigint, jsonb) from public, anon, authenticated;
revoke execute on function public.tocar_actualizado_en() from public, anon, authenticated;
grant execute on function public.crear_pedido(jsonb, jsonb) to service_role;
grant execute on function public.guardar_producto(bigint, jsonb) to service_role;
