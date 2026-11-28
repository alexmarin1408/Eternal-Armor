// Punto de entrada del módulo backend. La API lo importa como dependencia local:
//   import { crearBackend } from '@eternal-armor/backend';
import { crearRepositoriosMemoria } from './repositorios/memoria/index.js';
import {
  crearClienteSupabase,
  crearRepositoriosSupabase,
  crearVerificadorAdmin,
} from './repositorios/supabase/index.js';
import { crearServicioProductos } from './servicios/productos.servicio.js';
import { crearServicioPedidos } from './servicios/pedidos.servicio.js';

export { ErrorAplicacion, errores } from './dominio/errores.js';
export * as catalogo from './dominio/catalogo.js';
export { crearRepositoriosMemoria };

/** Arma los servicios sobre un conjunto de repositorios (memoria o Supabase) */
export function crearServicios(repositorios) {
  return {
    productos: crearServicioProductos(repositorios),
    pedidos: crearServicioPedidos(repositorios),
  };
}

/**
 * Crea el backend completo.
 * - Con { supabase: { url, claveSecreta } }: datos persistentes en Supabase y verificación
 *   de administradores con Supabase Auth.
 * - Sin configuración: repositorios en memoria (pruebas y desarrollo sin conexión).
 *   verificarAdmin queda en null y la API debe recibir otro verificador o rechazar la administración.
 */
export function crearBackend({ supabase, repositorios } = {}) {
  if (supabase?.url && supabase?.claveSecreta) {
    const cliente = crearClienteSupabase(supabase);
    const repos = crearRepositoriosSupabase(cliente);
    return { servicios: crearServicios(repos), repositorios: repos, verificarAdmin: crearVerificadorAdmin(cliente), origen: 'supabase' };
  }
  const repos = repositorios ?? crearRepositoriosMemoria();
  return { servicios: crearServicios(repos), repositorios: repos, verificarAdmin: null, origen: 'memoria' };
}
