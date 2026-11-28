import { ErrorAplicacion } from '@eternal-armor/backend';

export function rutaNoEncontrada(req, res) {
  res.status(404).json({ error: { codigo: 'RUTA_NO_ENCONTRADA', mensaje: `No existe ${req.method} ${req.originalUrl}` } });
}

/**
 * Manejador central de errores (Express lo reconoce por sus 4 parámetros).
 * Formato único de respuesta: { error: { codigo, mensaje, detalles? } }
 */
// eslint-disable-next-line no-unused-vars
export function manejarErrores(error, _req, res, _next) {
  if (error instanceof ErrorAplicacion) {
    return res.status(error.status).json({
      error: { codigo: error.codigo, mensaje: error.message, detalles: error.detalles },
    });
  }
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { codigo: 'JSON_INVALIDO', mensaje: 'El cuerpo no es un JSON válido.' } });
  }
  if (error.type === 'entity.too.large') {
    return res.status(413).json({ error: { codigo: 'CUERPO_DEMASIADO_GRANDE', mensaje: 'La solicitud es demasiado grande.' } });
  }
  // Error inesperado: se registra completo en el servidor, pero al cliente no se le muestran detalles internos
  console.error(error);
  res.status(500).json({ error: { codigo: 'ERROR_INTERNO', mensaje: 'Ocurrió un error inesperado. Intenta más tarde.' } });
}
