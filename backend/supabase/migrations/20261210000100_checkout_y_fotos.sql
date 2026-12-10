-- Eternal Armor · Migración 4: datos del checkout y fotos de las camisetas

/* ---------- 1. Pedidos: identificación, envío y método de pago ---------- */
-- Las columnas aceptan null para no afectar los pedidos anteriores; la API las exige en los nuevos.
alter table public.orders
  add column cliente_apellido text check (char_length(cliente_apellido) between 2 and 80),
  add column tipo_documento   text check (tipo_documento in ('CC', 'CE', 'PP', 'NIT')),
  add column documento        text check (documento ~ '^[A-Z0-9]{5,15}$'),
  add column departamento     text check (char_length(departamento) <= 60),
  add column barrio           text check (char_length(barrio) <= 80),
  add column info_adicional   text check (char_length(info_adicional) <= 160),
  add column metodo_pago      text check (metodo_pago in ('tarjeta', 'pse', 'contraentrega'));

-- crear_pedido guarda los campos nuevos. Solo cambia el INSERT del pedido y la respuesta.
create or replace function public.crear_pedido(p_cliente jsonb, p_items jsonb)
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

  drop table if exists pg_temp._items;
  create temporary table _items on commit drop as
  select (e ->> 'varianteId')::bigint as variant_id,
         sum((e ->> 'cantidad')::integer)::integer as cantidad
  from jsonb_array_elements(p_items) as e
  group by 1;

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

  v_envio := case when v_subtotal >= 200000 then 0 else 12000 end;

  insert into public.orders (
    cliente_nombre, cliente_apellido, cliente_email, cliente_telefono, tipo_documento, documento,
    departamento, ciudad, barrio, direccion, info_adicional, metodo_pago, subtotal, envio, total
  )
  values (
    p_cliente ->> 'nombre', p_cliente ->> 'apellido', p_cliente ->> 'email', p_cliente ->> 'telefono',
    p_cliente ->> 'tipoDocumento', p_cliente ->> 'documento',
    p_cliente ->> 'departamento', p_cliente ->> 'ciudad', p_cliente ->> 'barrio', p_cliente ->> 'direccion',
    nullif(p_cliente ->> 'infoAdicional', ''), p_cliente ->> 'metodoPago',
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
    'metodoPago', v_pedido.metodo_pago,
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

revoke execute on function public.crear_pedido(jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.crear_pedido(jsonb, jsonb) to service_role;

/* ---------- 2. Fotos de las camisetas ---------- */
-- Una foto por camiseta, color y vista. El archivo vive en Supabase Storage (bucket "productos");
-- aquí se guarda su ruta dentro del bucket.
create table public.product_images (
  id         bigint generated always as identity primary key,
  product_id bigint not null references public.products (id) on delete cascade,
  color      text not null check (color in ('negro', 'blanco', 'gris')),
  vista      text not null check (vista in ('frente', 'espalda')),
  ruta       text not null check (ruta ~ '^[0-9]+/[a-z]+-[a-z]+-[0-9]+\.(webp|jpg|png)$'),
  creado_en  timestamptz not null default now(),
  unique (product_id, color, vista)
);
comment on table public.product_images is 'Fotos reales por camiseta, color y vista. Sin foto se usa el dibujo SVG.';

alter table public.product_images enable row level security;

create policy "catalogo publico: fotos de productos activos"
on public.product_images for select
to anon, authenticated
using (
  exists (
    select 1 from public.products p
    where p.id = product_images.product_id and p.activo = true
  )
);

-- Solo la API (service_role) escribe fotos
revoke insert, update, delete on public.product_images from anon, authenticated;

-- Bucket público de lectura: cualquiera ve las fotos por su URL, pero solo la API puede subir o borrar
-- (anon y authenticated no tienen políticas de escritura en storage.objects).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('productos', 'productos', true, 5242880, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do nothing;
