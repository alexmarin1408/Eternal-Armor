// Genera backend/supabase/seed.sql a partir de src/datos/productos-demo.js
// Uso: npm run semilla (dentro de backend/). Luego ejecuta seed.sql en el SQL Editor de Supabase.
import { writeFileSync } from 'node:fs';
import { semillaProductos } from '../src/datos/productos-demo.js';
import { TALLAS } from '../src/dominio/catalogo.js';

const texto = (valor) => (valor == null ? 'null' : `'${String(valor).replaceAll("'", "''")}'`);

const filasProductos = semillaProductos.map((p) =>
  `  (${texto(p.slug)}, ${texto(p.nombre)}, ${texto(p.descripcion)}, ${p.precio}, ${texto(p.corte)}, ${texto(p.estampado)}, ${Boolean(p.nuevo)}, ${p.destacado ?? 'null'})`
);

const filasVariantes = [];
for (const producto of semillaProductos) {
  for (const color of Object.keys(producto.stock)) {
    for (const talla of TALLAS) {
      filasVariantes.push(`  (${filasVariantes.length + 1}, ${texto(producto.slug)}, ${texto(color)}, ${texto(talla)}, ${producto.stock[color][talla] ?? 0})`);
    }
  }
}

const sql = `-- Eternal Armor · Datos de demostración (generado por scripts/generar-semilla-sql.mjs)
-- Es idempotente: si una camiseta ya existe (mismo slug) no se duplica.

insert into public.products (slug, nombre, descripcion, precio, corte, estampado, nuevo, destacado)
values
${filasProductos.join(',\n')}
on conflict (slug) do nothing;

insert into public.product_variants (product_id, color, talla, stock)
select p.id, v.color, v.talla, v.stock
from (values
${filasVariantes.join(',\n')}
) as v (orden, slug, color, talla, stock)
join public.products p on p.slug = v.slug
order by v.orden -- conserva el orden de colores y tallas de la semilla
on conflict (product_id, color, talla) do nothing;
`;

const destino = new URL('../supabase/seed.sql', import.meta.url);
writeFileSync(destino, sql);
console.log(`seed.sql generado: ${semillaProductos.length} camisetas y ${filasVariantes.length} variantes.`);
