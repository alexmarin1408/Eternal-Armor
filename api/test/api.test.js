// Pruebas HTTP de la API: levanta la app en un puerto libre y la consume con fetch.
// Uso: npm test (dentro de api/)
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { crearBackend } from '@eternal-armor/backend';
import { crearApp } from '../src/app.js';

const TOKEN = 'token-de-prueba';

// Verificador falso con el mismo contrato que el de Supabase Auth
import { errores } from '@eternal-armor/backend';
async function verificarAdminFalso(token) {
  if (token === TOKEN) return { id: 'admin-1', email: 'admin@prueba.co' };
  if (token === 'token-cliente') throw errores.prohibido('Tu cuenta no tiene rol de administrador.');
  throw errores.noAutenticado('La sesión no es válida o expiró.');
}
const ORIGEN = 'http://localhost:5173';
let servidor;
let base;

before(async () => {
  const { servicios } = crearBackend();
  const app = crearApp({ servicios, config: { origenesPermitidos: [ORIGEN] }, verificarAdmin: verificarAdminFalso });
  await new Promise((listo) => {
    servidor = app.listen(0, listo);
  });
  base = `http://localhost:${servidor.address().port}/api`;
});

after(() => servidor.close());

async function pedir(ruta, { metodo = 'GET', cuerpo, token, cabeceras = {} } = {}) {
  const respuesta = await fetch(base + ruta, {
    method: metodo,
    headers: {
      ...(cuerpo !== undefined && { 'Content-Type': 'application/json' }),
      ...(token && { Authorization: `Bearer ${token}` }),
      ...cabeceras,
    },
    body: cuerpo === undefined ? undefined : typeof cuerpo === 'string' ? cuerpo : JSON.stringify(cuerpo),
  });
  const json = respuesta.headers.get('content-type')?.includes('json') ? await respuesta.json() : null;
  return { status: respuesta.status, json, cabeceras: respuesta.headers };
}

const cliente = {
  nombre: 'Ana', apellido: 'Gómez', email: 'ana@correo.co', telefono: '3001234567', tipoDocumento: 'CC', documento: '1020304050',
  departamento: 'Antioquia', ciudad: 'Medellín', barrio: 'Laureles', direccion: 'Calle 10 # 40-20', metodoPago: 'contraentrega',
};
const camiseta = {
  nombre: 'Asfalto',
  descripcion: 'Camiseta creada desde la prueba de la API.',
  precio: 68000,
  corte: 'regular',
  variantes: [
    { color: 'negro', talla: 'M', stock: 2 },
    { color: 'gris', talla: 'L', stock: 0 },
  ],
};

test('GET /api/salud responde ok', async () => {
  const { status, json } = await pedir('/salud');
  assert.equal(status, 200);
  assert.equal(json.estado, 'ok');
});

test('GET /api/productos devuelve el catálogo público con variantes', async () => {
  const { status, json } = await pedir('/productos');
  assert.equal(status, 200);
  assert.equal(json.datos.length, 8);
  assert.ok(json.datos.every((p) => p.activo && Array.isArray(p.variantes)));
});

test('GET /api/productos/:slug: 200 si existe, 404 si no', async () => {
  assert.equal((await pedir('/productos/escudo')).json.datos.nombre, 'Escudo');
  const noExiste = await pedir('/productos/no-existe');
  assert.equal(noExiste.status, 404);
  assert.equal(noExiste.json.error.codigo, 'NO_ENCONTRADO');
});

test('CORS: permite el origen configurado y no otros', async () => {
  const permitido = await pedir('/productos', { cabeceras: { Origin: ORIGEN } });
  assert.equal(permitido.cabeceras.get('access-control-allow-origin'), ORIGEN);
  const otro = await pedir('/productos', { cabeceras: { Origin: 'https://sitio-ajeno.example' } });
  assert.equal(otro.cabeceras.get('access-control-allow-origin'), null);
});

test('POST /api/pedidos calcula el total en el servidor y descuenta stock', async () => {
  const { status, json } = await pedir('/pedidos', {
    metodo: 'POST',
    cuerpo: { cliente, items: [{ varianteId: 'escudo-negro-M', cantidad: 2, precio: 1 }] },
  });
  assert.equal(status, 201);
  assert.equal(json.datos.total, 74900 * 2 + 12000);
  assert.match(json.datos.numero, /^EA-\d{8}-\d{6}$/);
  const escudo = (await pedir('/productos/escudo')).json.datos;
  assert.equal(escudo.variantes.find((v) => v.id === 'escudo-negro-M').stock, 3);
});

test('POST /api/pedidos: variante agotada → 409 y datos inválidos → 422', async () => {
  const agotada = await pedir('/pedidos', {
    metodo: 'POST',
    cuerpo: { cliente, items: [{ varianteId: 'guardia-nocturna-negro-L', cantidad: 1 }] },
  });
  assert.equal(agotada.status, 409);
  assert.equal(agotada.json.error.codigo, 'STOCK_INSUFICIENTE');

  const invalido = await pedir('/pedidos', { metodo: 'POST', cuerpo: { cliente: { nombre: 'A' }, items: [] } });
  assert.equal(invalido.status, 422);
  assert.ok(invalido.json.error.detalles.email);
});

test('JSON mal formado → 400 y ruta inexistente → 404', async () => {
  assert.equal((await pedir('/pedidos', { metodo: 'POST', cuerpo: '{malo' })).status, 400);
  assert.equal((await pedir('/no-existe')).status, 404);
});

test('administración: sin sesión → 401, sesión inválida → 401, usuario sin rol admin → 403', async () => {
  const sinToken = await pedir('/admin/productos', { metodo: 'POST', cuerpo: camiseta });
  assert.equal(sinToken.status, 401);
  const invalido = await pedir('/admin/productos', { metodo: 'POST', cuerpo: camiseta, token: 'vencido' });
  assert.equal(invalido.status, 401);
  const cliente = await pedir('/admin/productos', { metodo: 'POST', cuerpo: camiseta, token: 'token-cliente' });
  assert.equal(cliente.status, 403);
  assert.equal((await pedir('/productos')).json.datos.length, 8); // no se creó nada
});

test('CRUD de administración: crear, consultar, editar, stock y retirar', async () => {
  // POST
  const creada = await pedir('/admin/productos', { metodo: 'POST', cuerpo: camiseta, token: TOKEN });
  assert.equal(creada.status, 201);
  const { id, slug } = creada.json.datos;
  assert.equal(slug, 'asfalto');
  assert.equal(creada.cabeceras.get('location'), '/api/productos/asfalto');

  // aparece en el catálogo público
  assert.ok((await pedir('/productos')).json.datos.some((p) => p.slug === 'asfalto'));

  // duplicado → 409
  assert.equal((await pedir('/admin/productos', { metodo: 'POST', cuerpo: camiseta, token: TOKEN })).status, 409);

  // PUT
  const editada = await pedir(`/admin/productos/${id}`, { metodo: 'PUT', cuerpo: { ...camiseta, precio: 72000 }, token: TOKEN });
  assert.equal(editada.json.datos.precio, 72000);

  // PATCH precio y PATCH stock de una variante
  assert.equal((await pedir(`/admin/productos/${id}`, { metodo: 'PATCH', cuerpo: { precio: 71000 }, token: TOKEN })).json.datos.precio, 71000);
  const stock = await pedir(`/admin/productos/${id}/variantes/asfalto-gris-L`, { metodo: 'PATCH', cuerpo: { stock: 4 }, token: TOKEN });
  assert.equal(stock.json.datos.stock, 4);
  assert.equal((await pedir(`/admin/productos/${id}/variantes/asfalto-gris-L`, { metodo: 'PATCH', cuerpo: { stock: -1 }, token: TOKEN })).status, 422);

  // venta → DELETE desactiva en lugar de borrar
  await pedir('/pedidos', { metodo: 'POST', cuerpo: { cliente, items: [{ varianteId: 'asfalto-negro-M', cantidad: 1 }] } });
  const retirada = await pedir(`/admin/productos/${id}`, { metodo: 'DELETE', token: TOKEN });
  assert.equal(retirada.json.datos.accion, 'desactivado');
  assert.equal((await pedir('/productos/asfalto')).status, 404);
  const admin = await pedir(`/admin/productos/${id}`, { token: TOKEN });
  assert.equal(admin.json.datos.activo, false);

  // id inválido → 422; producto inexistente → 404
  assert.equal((await pedir('/admin/productos/abc', { token: TOKEN })).status, 422);
  assert.equal((await pedir('/admin/productos/999', { metodo: 'DELETE', token: TOKEN })).status, 404);
});

test('POST /api/pedidos/consulta: solo con número y correo correctos, sin datos personales', async () => {
  const creado = await pedir('/pedidos', { metodo: 'POST', cuerpo: { cliente, items: [{ varianteId: 'concreto-gris-L', cantidad: 1 }] } });
  const { numero } = creado.json.datos;

  const bien = await pedir('/pedidos/consulta', { metodo: 'POST', cuerpo: { numero: numero.toLowerCase(), email: 'ANA@correo.co' } });
  assert.equal(bien.status, 200);
  assert.equal(bien.json.datos.numero, numero);
  assert.equal(bien.json.datos.estado, 'confirmado');
  assert.equal(bien.json.datos.unidades, 1);
  assert.equal(JSON.stringify(bien.json.datos).includes('3001234567'), false); // sin teléfono ni documento

  const otroCorreo = await pedir('/pedidos/consulta', { metodo: 'POST', cuerpo: { numero, email: 'otra@correo.co' } });
  const noExiste = await pedir('/pedidos/consulta', { metodo: 'POST', cuerpo: { numero: 'EA-20990101-999999', email: 'ana@correo.co' } });
  assert.equal(otroCorreo.status, 404);
  assert.deepEqual(otroCorreo.json, noExiste.json); // misma respuesta: no revela si el número existe
  assert.equal((await pedir('/pedidos/consulta', { metodo: 'POST', cuerpo: { numero: '123' } })).status, 422);
});

test('fotos: PUT sube la imagen (solo admin) y DELETE la quita', async () => {
  const webp = Buffer.concat([Buffer.from('RIFF'), Buffer.alloc(4), Buffer.from('WEBPVP8 '), Buffer.alloc(16)]);
  const subir = (cuerpo, { token = TOKEN, tipo = 'image/webp', ruta = '/admin/productos/2/fotos/blanco/espalda' } = {}) =>
    fetch(base + ruta, {
      method: 'PUT',
      headers: { 'Content-Type': tipo, ...(token && { Authorization: `Bearer ${token}` }) },
      body: cuerpo,
    });

  assert.equal((await subir(webp, { token: null })).status, 401);
  const subida = await subir(webp);
  assert.equal(subida.status, 200);
  const { datos } = await subida.json();
  assert.match(datos.fotos.blanco.espalda, /blanco-espalda\.webp$/);

  // La foto también sale en el catálogo público
  const publico = await pedir(`/productos/${datos.slug}`);
  assert.equal(publico.json.datos.fotos.blanco.espalda, datos.fotos.blanco.espalda);

  assert.equal((await subir(Buffer.from('texto'), { tipo: 'text/plain' })).status, 422);
  assert.equal((await subir(Buffer.from('no es webp'))).status, 422);
  assert.equal((await subir(webp, { ruta: '/admin/productos/2/fotos/rojo/espalda' })).status, 422);
  assert.equal((await subir(Buffer.alloc(5 * 1024 * 1024))).status, 413);

  assert.equal((await pedir('/admin/productos/2/fotos/blanco/espalda', { metodo: 'DELETE', token: TOKEN })).status, 200);
  assert.equal((await pedir('/admin/productos/2/fotos/blanco/espalda', { metodo: 'DELETE', token: TOKEN })).status, 404);
});

test('GET /api/admin/pedidos lista pedidos solo con token', async () => {
  assert.equal((await pedir('/admin/pedidos')).status, 401);
  const { json } = await pedir('/admin/pedidos', { token: TOKEN });
  assert.ok(json.datos.length >= 1);
});

test('sin Supabase configurado la administración responde 503', async () => {
  const { servicios } = crearBackend();
  const app = crearApp({ servicios, config: { origenesPermitidos: [] } });
  const otro = await new Promise((listo) => {
    const s = app.listen(0, () => listo(s));
  });
  const respuesta = await fetch(`http://localhost:${otro.address().port}/api/admin/productos`, {
    headers: { Authorization: 'Bearer cualquiera' },
  });
  assert.equal(respuesta.status, 503);
  otro.close();
});
