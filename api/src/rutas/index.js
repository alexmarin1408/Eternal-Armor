import { Router } from 'express';
import { crearControladorProductos } from '../controladores/productos.controlador.js';
import { crearControladorPedidos } from '../controladores/pedidos.controlador.js';
import { requerirAdmin } from '../middlewares/autenticacion.js';
import { exigirCuerpoJson, validarIdNumerico, validarSlug } from '../middlewares/validar.js';

/** Rutas públicas: catálogo y creación de pedidos */
export function rutasPublicas(servicios) {
  const router = Router();
  const productos = crearControladorProductos(servicios);
  const pedidos = crearControladorPedidos(servicios);

  router.get('/productos', productos.listarPublicos);
  router.get('/productos/:slug', validarSlug, productos.obtenerPublico);
  router.post('/pedidos', exigirCuerpoJson, pedidos.crear);

  return router;
}

/** Rutas de administración: todas pasan primero por requerirAdmin */
export function rutasAdmin(servicios, verificarAdmin) {
  const router = Router();
  const productos = crearControladorProductos(servicios);
  const pedidos = crearControladorPedidos(servicios);

  router.use(requerirAdmin(verificarAdmin));

  router.get('/productos', productos.listarTodos);
  router.post('/productos', exigirCuerpoJson, productos.crear);
  router.get('/productos/:id', validarIdNumerico, productos.obtenerPorId);
  router.put('/productos/:id', validarIdNumerico, exigirCuerpoJson, productos.reemplazar);
  router.patch('/productos/:id', validarIdNumerico, exigirCuerpoJson, productos.actualizarParcial);
  router.patch('/productos/:id/variantes/:varianteId', validarIdNumerico, exigirCuerpoJson, productos.actualizarStock);
  router.delete('/productos/:id', validarIdNumerico, productos.retirar);
  router.get('/pedidos', pedidos.listar);

  return router;
}
