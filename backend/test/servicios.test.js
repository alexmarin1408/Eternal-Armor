// Pruebas de las reglas de negocio sin HTTP. Uso: npm test (dentro de backend/)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearBackend } from '../src/index.js';

const cliente = {
  nombre: 'Ana Gómez',
  email: 'ana@correo.co',
  telefono: '300 123 4567',
  ciudad: 'Medellín',
  direccion: 'Calle 10 # 40-20',
};

const nuevaCamiseta = {
  nombre: 'Prueba Ácida',
  descripcion: 'Camiseta de prueba',
  precio: 65000,
  corte: 'regular',
  variantes: [
    { color: 'negro', talla: 'M', stock: 3 },
    { color: 'negro', talla: 'L', stock: 0 },
  ],
};

test('el total se calcula con los precios del servidor y descuenta stock', async () => {
  const { servicios } = crearBackend();
  const pedido = await servicios.pedidos.crear({
    cliente,
    items: [{ varianteId: 'armadura-basica-negro-M', cantidad: 2, precio: 1 }], // precio falso ignorado
  });
  assert.equal(pedido.subtotal, 139800);
  assert.equal(pedido.envio, 12000);
  assert.equal(pedido.total, 151800);
  assert.match(pedido.numero, /^EA-\d{8}-\d{6}$/);
  const producto = await servicios.productos.obtenerPublico('armadura-basica');
  assert.equal(producto.variantes.find((v) => v.id === 'armadura-basica-negro-M').stock, 8);
});

test('una variante agotada no se vende y no se descuenta nada', async () => {
  const { servicios } = crearBackend();
  await assert.rejects(
    servicios.pedidos.crear({
      cliente,
      items: [
        { varianteId: 'armadura-basica-negro-M', cantidad: 1 },
        { varianteId: 'guardia-nocturna-negro-M', cantidad: 1 },
      ],
    }),
    { status: 409, codigo: 'STOCK_INSUFICIENTE' }
  );
  const producto = await servicios.productos.obtenerPublico('armadura-basica');
  assert.equal(producto.variantes.find((v) => v.id === 'armadura-basica-negro-M').stock, 10); // sin cambios
});

test('artículos repetidos se suman antes de validar el stock', async () => {
  const { servicios } = crearBackend();
  await assert.rejects(
    servicios.pedidos.crear({
      cliente,
      items: [
        { varianteId: 'escudo-negro-XL', cantidad: 1 },
        { varianteId: 'escudo-negro-XL', cantidad: 1 },
      ],
    }),
    { codigo: 'STOCK_INSUFICIENTE' }
  );
});

test('datos de cliente inválidos devuelven 422 con detalle por campo', async () => {
  const { servicios } = crearBackend();
  await assert.rejects(
    servicios.pedidos.crear({ cliente: { ...cliente, telefono: '6041234567' }, items: [{ varianteId: 'x', cantidad: 1 }] }),
    (error) => error.status === 422 && Boolean(error.detalles.telefono)
  );
});

test('crear, editar, cambiar stock y retirar una camiseta', async () => {
  const { servicios } = crearBackend();
  const creada = await servicios.productos.crear(nuevaCamiseta);
  assert.equal(creada.slug, 'prueba-acida');
  assert.equal(creada.variantes[0].id, 'prueba-acida-negro-M');

  await assert.rejects(servicios.productos.crear(nuevaCamiseta), { codigo: 'SLUG_DUPLICADO' });

  const editada = await servicios.productos.reemplazar(creada.id, { ...nuevaCamiseta, precio: 70000 });
  assert.equal(editada.precio, 70000);

  const variante = await servicios.productos.actualizarStock(creada.id, 'prueba-acida-negro-L', 5);
  assert.equal(variante.stock, 5);

  const resultado = await servicios.productos.retirar(creada.id);
  assert.equal(resultado.accion, 'eliminado'); // nunca se vendió
});

test('una camiseta con pedidos se desactiva en lugar de eliminarse', async () => {
  const { servicios } = crearBackend();
  await servicios.pedidos.crear({ cliente, items: [{ varianteId: 'hierro-gris-M', cantidad: 1 }] });
  const hierro = await servicios.productos.obtenerPublico('hierro');
  const resultado = await servicios.productos.retirar(hierro.id);
  assert.equal(resultado.accion, 'desactivado');
  await assert.rejects(servicios.productos.obtenerPublico('hierro'), { status: 404 });
  const todos = await servicios.productos.listarTodos();
  assert.equal(todos.find((p) => p.slug === 'hierro').activo, false);
});

test('validación de producto: precio entero en pesos y variantes válidas', async () => {
  const { servicios } = crearBackend();
  await assert.rejects(servicios.productos.crear({ ...nuevaCamiseta, nombre: 'Otra', precio: 65000.5 }), (e) => Boolean(e.detalles.precio));
  await assert.rejects(
    servicios.productos.crear({ ...nuevaCamiseta, nombre: 'Otra', variantes: [{ color: 'rojo', talla: 'M', stock: 1 }] }),
    (e) => Boolean(e.detalles.variantes)
  );
});
