-- Eternal Armor · Migración 1: esquema de la tienda
-- Tablas: products, product_variants, orders, order_items
-- Precios en pesos colombianos ENTEROS (integer). Stock por combinación talla + color.

create table public.products (
  id             bigint generated always as identity primary key,
  slug           text not null unique check (slug ~ '^[a-z0-9-]{1,60}$'),
  nombre         text not null check (char_length(nombre) between 3 and 80),
  descripcion    text not null default '' check (char_length(descripcion) <= 500),
  precio         integer not null check (precio between 10000 and 1000000),
  corte          text not null default 'regular' check (corte in ('regular', 'oversize')),
  estampado      text not null default 'liso'
                 check (estampado in ('liso', 'escudo', 'monograma', 'palabra', 'calle', 'franjas', 'luna', 'concreto')),
  nuevo          boolean not null default false,
  destacado      smallint check (destacado between 1 and 99),
  activo         boolean not null default true,
  creado_en      timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);
comment on table public.products is 'Camisetas del catálogo. activo = false las retira sin borrar el historial.';

create table public.product_variants (
  id         bigint generated always as identity primary key,
  product_id bigint not null references public.products (id) on delete cascade,
  color      text not null check (color in ('negro', 'blanco', 'gris')),
  talla      text not null check (talla in ('S', 'M', 'L', 'XL')),
  stock      integer not null default 0 check (stock between 0 and 9999),
  unique (product_id, color, talla)
);
comment on table public.product_variants is 'Una fila por combinación talla + color, con su stock.';
create index product_variants_product_id_idx on public.product_variants (product_id);

create table public.orders (
  id               bigint generated always as identity primary key,
  numero           text unique,
  cliente_nombre   text not null check (char_length(cliente_nombre) between 3 and 80),
  cliente_email    text not null check (char_length(cliente_email) <= 120),
  cliente_telefono text not null check (cliente_telefono ~ '^3[0-9]{9}$'),
  ciudad           text not null,
  direccion        text not null,
  subtotal         integer not null check (subtotal >= 0),
  envio            integer not null check (envio >= 0),
  total            integer not null,
  estado           text not null default 'confirmado' check (estado in ('confirmado', 'cancelado')),
  creado_en        timestamptz not null default now(),
  constraint orders_total_correcto check (total = subtotal + envio)
);
comment on table public.orders is 'Pedidos de demostración (sin cobro). Contiene datos personales: sin acceso público.';

create table public.order_items (
  id              bigint generated always as identity primary key,
  order_id        bigint not null references public.orders (id) on delete cascade,
  -- restrict: no se puede borrar una variante ni un producto que ya se vendió
  variant_id      bigint not null references public.product_variants (id) on delete restrict,
  product_id      bigint not null references public.products (id) on delete restrict,
  nombre_producto text not null,
  color           text not null,
  talla           text not null,
  cantidad        integer not null check (cantidad between 1 and 99),
  precio_unitario integer not null check (precio_unitario > 0),
  unique (order_id, variant_id)
);
comment on table public.order_items is 'Artículos del pedido con el precio vigente al momento de la compra.';
create index order_items_order_id_idx on public.order_items (order_id);
create index order_items_variant_id_idx on public.order_items (variant_id);
create index order_items_product_id_idx on public.order_items (product_id);

-- Mantiene actualizado_en al día en cada UPDATE de products
create function public.tocar_actualizado_en()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.actualizado_en := now();
  return new;
end;
$$;

create trigger products_actualizado_en
before update on public.products
for each row execute function public.tocar_actualizado_en();
