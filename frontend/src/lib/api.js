// Cliente de la API REST de Eternal Armor.
// La URL base sale de la variable de entorno VITE_API_URL (archivo frontend/.env).
// Solo va aquí información pública: nunca se usa el prefijo VITE_ para un secreto.

const API_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api').replace(/\/$/, '');
const TIEMPO_MAXIMO_MS = 10000;

/** Error con el código HTTP y el código de negocio que devuelve la API */
export class ErrorApi extends Error {
  constructor(mensaje, { status = 0, codigo = 'RED', detalles } = {}) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.status = status;
    this.codigo = codigo;
    this.detalles = detalles;
  }
}

/**
 * Hace la petición, convierte la respuesta JSON y unifica los errores.
 * Todas las respuestas correctas tienen la forma { datos }; los errores, { error: { codigo, mensaje } }.
 */
async function solicitar(ruta, { metodo = 'GET', cuerpo, archivo, token, tiempoMaximo = TIEMPO_MAXIMO_MS } = {}) {
  const controlador = new AbortController();
  const temporizador = setTimeout(() => controlador.abort(), tiempoMaximo);

  let respuesta;
  try {
    respuesta = await fetch(`${API_URL}${ruta}`, {
      method: metodo,
      headers: {
        ...(cuerpo && { 'Content-Type': 'application/json' }),
        // Una foto viaja tal cual, con su tipo (image/webp, image/jpeg...)
        ...(archivo && { 'Content-Type': archivo.type }),
        // Token de sesión de Supabase Auth: la API lo verifica antes de cualquier cambio
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: archivo ?? (cuerpo ? JSON.stringify(cuerpo) : undefined),
      signal: controlador.signal,
    });
  } catch (error) {
    // fetch solo falla aquí si no hubo respuesta: servidor apagado, sin red, CORS o tiempo agotado
    const mensaje = error.name === 'AbortError'
      ? 'El servidor tardó demasiado en responder.'
      : 'No pudimos conectar con el servidor.';
    throw new ErrorApi(mensaje, { codigo: 'RED' });
  } finally {
    clearTimeout(temporizador);
  }

  const json = await respuesta.json().catch(() => null);
  if (!respuesta.ok) {
    throw new ErrorApi(json?.error?.mensaje ?? `Error ${respuesta.status} del servidor.`, {
      status: respuesta.status,
      codigo: json?.error?.codigo ?? 'HTTP',
      detalles: json?.error?.detalles,
    });
  }
  return json?.datos;
}

/** GET /productos → lista de camisetas activas */
export function obtenerProductos() {
  return solicitar('/productos');
}

/** GET /productos/:slug → la camiseta, o null si no existe (404) */
export async function obtenerProducto(slug) {
  try {
    return await solicitar(`/productos/${encodeURIComponent(slug)}`);
  } catch (error) {
    if (error.status === 404) return null;
    throw error;
  }
}

/**
 * POST /pedidos. Solo se envía qué variantes y cuántas: el servidor calcula precios y total.
 * @param {object} cliente  datos del formulario
 * @param {Array} articulos artículos del carrito
 */
export function crearPedido(cliente, articulos) {
  return solicitar('/pedidos', {
    metodo: 'POST',
    cuerpo: {
      cliente,
      items: articulos.map((a) => ({ varianteId: a.id, cantidad: a.cantidad })),
    },
  });
}

/** POST /pedidos/consulta → estado de un pedido (exige número y correo) */
export function consultarPedido(numero, email) {
  return solicitar('/pedidos/consulta', { metodo: 'POST', cuerpo: { numero, email } });
}

/* ---------- Administración (requieren el access_token de la sesión del administrador) ---------- */

export const admin = {
  listarProductos: (token) => solicitar('/admin/productos', { token }),
  crearProducto: (token, datos) => solicitar('/admin/productos', { metodo: 'POST', cuerpo: datos, token }),
  reemplazarProducto: (token, id, datos) => solicitar(`/admin/productos/${id}`, { metodo: 'PUT', cuerpo: datos, token }),
  cambiarEstado: (token, id, activo) => solicitar(`/admin/productos/${id}`, { metodo: 'PATCH', cuerpo: { activo }, token }),
  cambiarStock: (token, id, varianteId, stock) =>
    solicitar(`/admin/productos/${id}/variantes/${varianteId}`, { metodo: 'PATCH', cuerpo: { stock }, token }),
  retirarProducto: (token, id) => solicitar(`/admin/productos/${id}`, { metodo: 'DELETE', token }),
  listarPedidos: (token) => solicitar('/admin/pedidos', { token }),
  subirFoto: (token, id, color, vista, archivo) =>
    solicitar(`/admin/productos/${id}/fotos/${color}/${vista}`, { metodo: 'PUT', archivo, token, tiempoMaximo: 60000 }),
  eliminarFoto: (token, id, color, vista) =>
    solicitar(`/admin/productos/${id}/fotos/${color}/${vista}`, { metodo: 'DELETE', token }),
};
