-- Eternal Armor · Datos de demostración (generado por scripts/generar-semilla-sql.mjs)
-- Es idempotente: si una camiseta ya existe (mismo slug) no se duplica.

insert into public.products (slug, nombre, descripcion, precio, corte, estampado, nuevo, destacado)
values
  ('armadura-basica', 'Armadura Básica', 'La base de todo outfit urbano: camiseta lisa de corte regular en algodón peinado de 220 g, cuello en rib reforzado y costuras dobles.', 69900, 'regular', 'liso', false, 4),
  ('escudo', 'Escudo', 'Escudo con el monograma EA estampado en serigrafía sobre el pecho y la marca en la espalda. Corte regular, algodón de 220 g.', 74900, 'regular', 'escudo', true, 1),
  ('monograma', 'Monograma', 'Monograma EA discreto en el pecho y en gran formato en la espalda. Una pieza para quienes prefieren la marca sin gritarla.', 79900, 'regular', 'monograma', false, 2),
  ('medianoche-oversize', 'Medianoche Oversize', 'Corte oversize con hombro caído y la frase ETERNAL ARMOR al frente. Pensada para usar holgada.', 89900, 'oversize', 'palabra', false, 3),
  ('calle-10', 'Calle 10', 'Homenaje a la calle más movida de la ciudad. Estampado en recuadro y corte oversize.', 72900, 'oversize', 'calle', false, null),
  ('hierro', 'Hierro', 'Tres franjas horizontales sobre la parte baja del torso. Corte regular con caída firme.', 84900, 'regular', 'franjas', false, null),
  ('guardia-nocturna', 'Guardia Nocturna', 'Luna creciente y la leyenda GUARDIA NOCTURNA. Edición limitada que ya se agotó.', 94900, 'regular', 'luna', false, null),
  ('concreto', 'Concreto', 'Cuadrícula ajedrezada inspirada en las fachadas de la ciudad. Corte oversize.', 77900, 'oversize', 'concreto', false, null)
on conflict (slug) do nothing;

insert into public.product_variants (product_id, color, talla, stock)
select p.id, v.color, v.talla, v.stock
from (values
  (1, 'armadura-basica', 'negro', 'S', 6),
  (2, 'armadura-basica', 'negro', 'M', 10),
  (3, 'armadura-basica', 'negro', 'L', 8),
  (4, 'armadura-basica', 'negro', 'XL', 4),
  (5, 'armadura-basica', 'blanco', 'S', 5),
  (6, 'armadura-basica', 'blanco', 'M', 7),
  (7, 'armadura-basica', 'blanco', 'L', 0),
  (8, 'armadura-basica', 'blanco', 'XL', 3),
  (9, 'armadura-basica', 'gris', 'S', 0),
  (10, 'armadura-basica', 'gris', 'M', 4),
  (11, 'armadura-basica', 'gris', 'L', 5),
  (12, 'armadura-basica', 'gris', 'XL', 2),
  (13, 'escudo', 'blanco', 'S', 4),
  (14, 'escudo', 'blanco', 'M', 6),
  (15, 'escudo', 'blanco', 'L', 5),
  (16, 'escudo', 'blanco', 'XL', 0),
  (17, 'escudo', 'negro', 'S', 3),
  (18, 'escudo', 'negro', 'M', 5),
  (19, 'escudo', 'negro', 'L', 2),
  (20, 'escudo', 'negro', 'XL', 1),
  (21, 'monograma', 'gris', 'S', 0),
  (22, 'monograma', 'gris', 'M', 2),
  (23, 'monograma', 'gris', 'L', 1),
  (24, 'monograma', 'gris', 'XL', 0),
  (25, 'monograma', 'blanco', 'S', 0),
  (26, 'monograma', 'blanco', 'M', 1),
  (27, 'monograma', 'blanco', 'L', 0),
  (28, 'monograma', 'blanco', 'XL', 0),
  (29, 'medianoche-oversize', 'negro', 'S', 0),
  (30, 'medianoche-oversize', 'negro', 'M', 6),
  (31, 'medianoche-oversize', 'negro', 'L', 7),
  (32, 'medianoche-oversize', 'negro', 'XL', 5),
  (33, 'calle-10', 'blanco', 'S', 3),
  (34, 'calle-10', 'blanco', 'M', 4),
  (35, 'calle-10', 'blanco', 'L', 6),
  (36, 'calle-10', 'blanco', 'XL', 0),
  (37, 'calle-10', 'gris', 'S', 2),
  (38, 'calle-10', 'gris', 'M', 3),
  (39, 'calle-10', 'gris', 'L', 0),
  (40, 'calle-10', 'gris', 'XL', 0),
  (41, 'hierro', 'gris', 'S', 5),
  (42, 'hierro', 'gris', 'M', 5),
  (43, 'hierro', 'gris', 'L', 4),
  (44, 'hierro', 'gris', 'XL', 3),
  (45, 'hierro', 'blanco', 'S', 2),
  (46, 'hierro', 'blanco', 'M', 3),
  (47, 'hierro', 'blanco', 'L', 3),
  (48, 'hierro', 'blanco', 'XL', 0),
  (49, 'guardia-nocturna', 'negro', 'S', 0),
  (50, 'guardia-nocturna', 'negro', 'M', 0),
  (51, 'guardia-nocturna', 'negro', 'L', 0),
  (52, 'guardia-nocturna', 'negro', 'XL', 0),
  (53, 'concreto', 'gris', 'S', 0),
  (54, 'concreto', 'gris', 'M', 0),
  (55, 'concreto', 'gris', 'L', 4),
  (56, 'concreto', 'gris', 'XL', 6),
  (57, 'concreto', 'negro', 'S', 0),
  (58, 'concreto', 'negro', 'M', 3),
  (59, 'concreto', 'negro', 'L', 5),
  (60, 'concreto', 'negro', 'XL', 2)
) as v (orden, slug, color, talla, stock)
join public.products p on p.slug = v.slug
order by v.orden -- conserva el orden de colores y tallas de la semilla
on conflict (product_id, color, talla) do nothing;
