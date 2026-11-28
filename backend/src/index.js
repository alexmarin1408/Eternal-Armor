// Punto de entrada del módulo backend. La API lo importa como dependencia local:
//   import { crearBackend } from '@eternal-armor/backend';
import { crearRepositoriosMemoria } from './repositorios/memoria/index.js';
import { crearServicioProductos } from './servicios/productos.servicio.js';
import { crearServicioPedidos } from './servicios/pedidos.servicio.js';

export { ErrorAplicacion, errores } from './dominio/errores.js';
export * as catalogo from './dominio/catalogo.js';
export { crearRepositoriosMemoria };

/** Arma los servicios sobre un conjunto de repositorios (memoria hoy, Supabase en la etapa 5) */
export function crearServicios(repositorios) {
  return {
    productos: crearServicioProductos(repositorios),
    pedidos: crearServicioPedidos(repositorios),
  };
}

export function crearBackend({ repositorios = crearRepositoriosMemoria() } = {}) {
  return { servicios: crearServicios(repositorios), repositorios };
}
