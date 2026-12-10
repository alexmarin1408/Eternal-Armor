// Pruebas rápidas de la lógica pura (filtros, orden, stock, carrito y validación).
// Uso: node frontend/scripts/probar-utilidades.mjs
import assert from 'node:assert/strict';
// Datos de ejemplo con el mismo formato que devuelve la API (GET /api/productos)
import { productosDemo } from '../../backend/src/datos/productos-demo.js';

const productos = productosDemo();
import {
  filtrarProductos,
  ordenarProductos,
  stockTotal,
  disponibilidad,
  variantesDe,
  normalizar,
  imagenDe,
} from '../src/lib/utilidades.js';
import { validarPedido } from '../src/lib/validacion.js';
import {
  agregarArticulo,
  cambiarCantidad,
  eliminarArticulo,
  contarArticulos,
  calcularSubtotal,
  calcularEnvio,
} from '../src/lib/carrito.js';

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
  assert.ok(blancos.every((p) => p.variantes.some((v) => v.color === 'blanco')));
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

prueba('la foto real reemplaza al dibujo solo en su color y vista', () => {
  const camiseta = { slug: 'escudo', fotos: { negro: { frente: 'https://fotos.ejemplo/escudo.webp' } } };
  assert.equal(imagenDe(camiseta, 'negro'), 'https://fotos.ejemplo/escudo.webp');
  assert.equal(imagenDe(camiseta, 'negro', 'espalda'), '/img/productos/escudo-negro-espalda.svg');
  assert.equal(imagenDe({ slug: 'escudo' }, 'blanco'), '/img/productos/escudo-blanco-frente.svg');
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
  assert.deepEqual(Object.keys(vacio).sort(), [
    'apellido', 'barrio', 'ciudad', 'departamento', 'direccion', 'documento', 'email', 'metodoPago', 'nombre', 'telefono', 'tipoDocumento',
  ]);
  const datos = {
    email: 'ana@correo.co',
    nombre: 'Ana',
    apellido: 'Gómez',
    telefono: '300 123 4567',
    tipoDocumento: 'CC',
    documento: '1.020.304.050',
    departamento: 'Antioquia',
    ciudad: 'Medellín',
    barrio: 'Laureles',
    direccion: 'Calle 10 # 40-20',
    metodoPago: 'pse',
  };
  assert.deepEqual(validarPedido(datos), {});
  assert.ok(validarPedido({ ...datos, tipoDocumento: 'NIT', documento: '123' }).documento);
  assert.ok(validarPedido({ ...datos, departamento: 'Medellín' }).departamento);
  assert.ok(validarPedido({ telefono: '6041234567' }).telefono); // fijo, no celular
  assert.ok(validarPedido({ email: 'ana@correo' }).email);
});

prueba('el carrito no muta el arreglo y respeta el stock', () => {
  const camiseta = { id: 'escudo-negro-XL', precio: 74900, stock: 2 };
  const vacio = [];
  const uno = agregarArticulo(vacio, camiseta);
  assert.equal(vacio.length, 0); // el original no cambia
  const tres = agregarArticulo(agregarArticulo(uno, camiseta), camiseta);
  assert.equal(tres[0].cantidad, 2); // tope de stock
  assert.equal(cambiarCantidad(tres, camiseta.id, 50)[0].cantidad, 2);
  assert.equal(cambiarCantidad(tres, camiseta.id, 0).length, 0);
  assert.equal(eliminarArticulo(tres, camiseta.id).length, 0);
  assert.deepEqual(agregarArticulo([], { ...camiseta, stock: 0 }), []); // agotada no entra
});

prueba('totales y envío', () => {
  const articulos = [
    { id: 'a', precio: 69900, cantidad: 1 },
    { id: 'b', precio: 74900, cantidad: 2 },
  ];
  assert.equal(contarArticulos(articulos), 3);
  assert.equal(calcularSubtotal(articulos), 219700);
  assert.equal(calcularEnvio(219700), 0);
  assert.equal(calcularEnvio(69900), 12000);
  assert.equal(calcularEnvio(0), 0);
});

console.log(`\n${pruebas} pruebas superadas.`);
