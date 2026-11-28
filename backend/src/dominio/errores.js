/**
 * Error esperado de la aplicación (regla de negocio, validación, permisos...).
 * Lleva el código HTTP que la API debe responder y un código legible por el frontend.
 */
export class ErrorAplicacion extends Error {
  constructor(status, codigo, mensaje, detalles) {
    super(mensaje);
    this.name = 'ErrorAplicacion';
    this.status = status;
    this.codigo = codigo;
    this.detalles = detalles;
  }
}

export const errores = {
  validacion: (detalles, mensaje = 'Revisa los datos enviados.') =>
    new ErrorAplicacion(422, 'VALIDACION', mensaje, detalles),
  noEncontrado: (mensaje = 'Recurso no encontrado.') => new ErrorAplicacion(404, 'NO_ENCONTRADO', mensaje),
  conflicto: (codigo, mensaje, detalles) => new ErrorAplicacion(409, codigo, mensaje, detalles),
  noAutenticado: (mensaje = 'Inicia sesión como administrador.') =>
    new ErrorAplicacion(401, 'NO_AUTENTICADO', mensaje),
  prohibido: (mensaje = 'No tienes permisos para esta acción.') => new ErrorAplicacion(403, 'PROHIBIDO', mensaje),
};
