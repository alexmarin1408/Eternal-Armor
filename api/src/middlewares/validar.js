import { errores } from '@eternal-armor/backend';

/** Valida la forma de la solicitud antes de llegar al controlador */

export function exigirCuerpoJson(req, _res, next) {
  if (!req.is('application/json') || req.body == null || typeof req.body !== 'object' || Array.isArray(req.body)) {
    return next(errores.validacion({ cuerpo: 'Envía un objeto JSON con Content-Type: application/json.' }));
  }
  next();
}

/** :id debe ser un entero positivo */
export function validarIdNumerico(req, _res, next) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return next(errores.validacion({ id: 'El id debe ser un entero positivo.' }));
  req.params.id = id;
  next();
}

/** :slug solo con minúsculas, números y guiones */
export function validarSlug(req, _res, next) {
  if (!/^[a-z0-9-]{1,60}$/.test(req.params.slug)) {
    return next(errores.noEncontrado('No encontramos esta camiseta.'));
  }
  next();
}
