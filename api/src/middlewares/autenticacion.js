import { timingSafeEqual } from 'node:crypto';
import { errores } from '@eternal-armor/backend';

/** Compara en tiempo constante para no filtrar información por la duración de la respuesta */
function sonIguales(a, b) {
  const bufferA = Buffer.from(a);
  const bufferB = Buffer.from(b);
  return bufferA.length === bufferB.length && timingSafeEqual(bufferA, bufferB);
}

/**
 * Etapa 4: protege las rutas de administración con un token del servidor
 * (cabecera Authorization: Bearer <API_ADMIN_TOKEN>).
 * Etapa 5: se reemplaza por la verificación de la sesión de Supabase Auth y el rol de administrador.
 */
export function requerirAdmin({ tokenAdmin }) {
  return (req, _res, next) => {
    const [tipo, token] = (req.get('authorization') ?? '').split(' ');
    if (tipo !== 'Bearer' || !token) return next(errores.noAutenticado());
    if (!tokenAdmin || !sonIguales(token, tokenAdmin)) return next(errores.prohibido());
    next();
  };
}
