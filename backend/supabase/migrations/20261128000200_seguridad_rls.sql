-- Eternal Armor · Migración 2: Row Level Security
-- Regla general: el navegador (roles anon y authenticated) solo puede LEER el catálogo activo.
-- Todas las escrituras y los pedidos pasan por la API, que usa la clave secreta (rol service_role,
-- que omite RLS) DESPUÉS de verificar la sesión y el rol de administrador.

alter table public.products         enable row level security;
alter table public.product_variants enable row level security;
alter table public.orders           enable row level security;
alter table public.order_items      enable row level security;

-- Catálogo: lectura pública solo de camisetas activas
create policy "catalogo publico: productos activos"
on public.products for select
to anon, authenticated
using (activo = true);

create policy "catalogo publico: variantes de productos activos"
on public.product_variants for select
to anon, authenticated
using (
  exists (
    select 1 from public.products p
    where p.id = product_variants.product_id and p.activo = true
  )
);

-- Sin políticas de INSERT, UPDATE ni DELETE en products y product_variants:
-- con RLS activo, anon y authenticated no pueden modificar el catálogo.

-- orders y order_items: RLS activo y SIN políticas → ningún acceso para anon ni authenticated.
-- Los datos personales de los pedidos solo se leen desde el servidor.

-- Defensa adicional: se retiran privilegios de escritura a los roles del navegador
revoke insert, update, delete on public.products, public.product_variants from anon, authenticated;
revoke all on public.orders, public.order_items from anon, authenticated;
