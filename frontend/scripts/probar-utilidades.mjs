// Pruebas rápidas de la lógica pura (filtros, orden, stock y validación).
// Uso: node frontend/scripts/probar-utilidades.mjs
import assert from 'node:assert/strict';
import { productos } from '../src/js/datos.js';
import {
  filtrarProductos,
  ordenarProductos,
  stockTotal,
  disponibilidad,
  variantesDe,
  normalizar,
} from '../src/js/utilidades.js';
import { validarPedido } from '../src/js/validacion.js';

const nombres = (lista) => lista.map((p) => p.slug);
let pruebas = 0;
function prueba(descripcion, fn) {
  fn();
  pruebas++;
  console.log(`✔ ${descripcion}`);
}

prueba('la búsqueda ignora tildes y mayúsculas', () => {
  assert.equal(normalizar('  BÁSICA '), 'basica');
  assert.deepEqual(nombres(filtrarProductos(productos, { texto: 'basica' })), ['armadura-basica']);
});

prueba('filtrar por color devuelve solo productos que se ofrecen en ese color', () => {
  const blancos = filtrarProductos(productos, { colores: ['blanco'] });
  assert.ok(blancos.every((p) => 'blanco' in p.stock));
  assert.ok(!nombres(blancos).includes('medianoche-oversize'));
});

prueba('filtrar por talla exige stock en esa talla', () => {
  const xl = filtrarProductos(productos, { tallas: ['XL'] });
  assert.ok(!nombres(xl).includes('guardia-nocturna')); // agotada
  assert.ok(!nombres(xl).includes('monograma')); // XL en 0 en todos los colores
});

prueba('talla + color se combinan sobre la misma variante', () => {
  // Calle 10 tiene L en blanco pero no en gris
  assert.ok(nombres(filtrarProductos(productos, { tallas: ['L'], colores: ['blanco'] })).includes('calle-10'));
  assert.ok(!nombres(filtrarProductos(productos, { tallas: ['L'], colores: ['gris'] })).includes('calle-10'));
});

prueba('ordenar por precio no modifica el arreglo original', () => {
  const original = nombres(productos);
  const asc = ordenarProductos(productos, 'precio-asc');
  assert.deepEqual(nombres(productos), original);
  for (let i = 1; i < asc.length; i++) assert.ok(asc[i - 1].precio <= asc[i].precio);
  const desc = ordenarProductos(productos, 'precio-desc');
  assert.equal(desc[0].slug, 'guardia-nocturna');
});

prueba('stock y disponibilidad', () => {
  const guardia = productos.find((p) => p.slug === 'guardia-nocturna');
  assert.equal(stockTotal(guardia), 0);
  assert.equal(disponibilidad(guardia).agotado, true);
  const monograma = productos.find((p) => p.slug === 'monograma');
  assert.equal(disponibilidad(monograma).texto, 'Últimas unidades');
  assert.equal(variantesDe(monograma).length, 8); // 2 colores × 4 tallas
});

prueba('validación del pedido', () => {
  const vacio = validarPedido({});
  assert.deepEqual(Object.keys(vacio).sort(), ['ciudad', 'direccion', 'email', 'nombre', 'telefono']);
  const correcto = validarPedido({
    nombre: 'Ana Gómez',
    email: 'ana@correo.co',
    telefono: '300 123 4567',
    ciudad: 'Medellín',
    direccion: 'Calle 10 # 40-20',
  });
  assert.deepEqual(correcto, {});
  assert.ok(validarPedido({ telefono: '6041234567' }).telefono); // fijo, no celular
  assert.ok(validarPedido({ email: 'ana@correo' }).email);
});

console.log(`\n${pruebas} pruebas superadas.`);
