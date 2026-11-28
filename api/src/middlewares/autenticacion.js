import { ErrorAplicacion, errores } from '@eternal-armor/backend';

/**
 * Protege las rutas de administración.
 * 1. Lee el token de sesión de Supabase Auth (cabecera Authorization: Bearer <access_token>).
 * 2. verificarAdmin(token) lo valida con Supabase y exige app_metadata.role === 'admin'.
 * Sin token → 401. Token válido pero sin rol → 403. El verificador se inyecta para poder probarlo.
 */
export function requerirAdmin(verificarAdmin) {
  return async (req, _res, next) => {
    if (!verificarAdmin) {
      return next(new ErrorAplicacion(503, 'ADMIN_NO_CONFIGURADO', 'La administración requiere configurar Supabase en el servidor.'));
    }
    const [tipo, token] = (req.get('authorization') ?? '').split(' ');
    if (tipo !== 'Bearer' || !token) return next(errores.noAutenticado());
    try {
      req.admin = await verificarAdmin(token);
      next();
    } catch (error) {
      next(error);
    }
  };
}
