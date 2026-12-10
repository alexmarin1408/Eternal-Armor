// Reglas de negocio del catálogo. No sabe nada de HTTP ni de la base de datos:
// recibe un repositorio y lanza ErrorAplicacion cuando algo no se puede hacer.
import { validarProducto, validarStock, validarFoto, validarColorVista } from '../dominio/validaciones.js';
import { errores } from '../dominio/errores.js';

export function crearServicioProductos({ productos }) {
  async function exigirProducto(id) {
    const producto = await productos.obtenerPorId(id);
    if (!producto) throw errores.noEncontrado('La camiseta no existe.');
    return producto;
  }

  async function exigirSlugLibre(slug, excluirId) {
    if (await productos.existeSlug(slug, excluirId)) {
      throw errores.conflicto('SLUG_DUPLICADO', 'Ya existe una camiseta con ese nombre o slug.', { slug });
    }
  }

  return {
    /** Catálogo público: solo productos activos */
    listarPublicos: () => productos.listar({ soloActivos: true }),

    async obtenerPublico(slug) {
      const producto = await productos.obtenerPorSlug(slug, { soloActivos: true });
      if (!producto) throw errores.noEncontrado('No encontramos esta camiseta.');
      return producto;
    },

    /** Administración: incluye los retirados */
    listarTodos: () => productos.listar({ soloActivos: false }),

    obtenerPorId: exigirProducto,

    async crear(datos) {
      const producto = validarProducto(datos);
      await exigirSlugLibre(producto.slug);
      return productos.crear(producto);
    },

    async reemplazar(id, datos) {
      await exigirProducto(id);
      const producto = validarProducto(datos);
      await exigirSlugLibre(producto.slug, id);
      return productos.reemplazar(id, producto);
    },

    /** Cambios parciales simples: activo y/o precio */
    async actualizarParcial(id, cambios) {
      const actual = await exigirProducto(id);
      const permitidos = {};
      if ('activo' in cambios) {
        if (typeof cambios.activo !== 'boolean') throw errores.validacion({ activo: 'Debe ser true o false.' });
        permitidos.activo = cambios.activo;
      }
      if ('precio' in cambios) {
        // Reutiliza la validación completa con el precio nuevo
        validarProducto({ ...actual, precio: cambios.precio });
        permitidos.precio = cambios.precio;
      }
      if (Object.keys(permitidos).length === 0) {
        throw errores.validacion({ cuerpo: 'Envía "activo" y/o "precio".' });
      }
      return productos.actualizarCampos(id, permitidos);
    },

    async actualizarStock(id, varianteId, stock) {
      await exigirProducto(id);
      const variante = await productos.actualizarStock(id, varianteId, validarStock(stock));
      if (!variante) throw errores.noEncontrado('La variante no existe en esta camiseta.');
      return variante;
    },

    /** Guarda (o reemplaza) la foto de un color y vista. Devuelve la camiseta con sus fotos. */
    async subirFoto(id, datos) {
      const foto = validarFoto(datos);
      await exigirProducto(id);
      return productos.guardarFoto(id, foto);
    },

    async eliminarFoto(id, color, vista) {
      validarColorVista(color, vista);
      await exigirProducto(id);
      const producto = await productos.eliminarFoto(id, color, vista);
      if (!producto) throw errores.noEncontrado('Ese color no tiene foto en esa vista.');
      return producto;
    },

    /**
     * Retirar: si la camiseta ya aparece en pedidos se DESACTIVA (para conservar el historial);
     * si nunca se vendió, se elimina.
     */
    async retirar(id) {
      await exigirProducto(id);
      if (await productos.tienePedidos(id)) {
        await productos.actualizarCampos(id, { activo: false });
        return { accion: 'desactivado', mensaje: 'La camiseta tiene pedidos: se retiró del catálogo y se conserva el historial.' };
      }
      await productos.eliminar(id);
      return { accion: 'eliminado', mensaje: 'La camiseta se eliminó.' };
    },
  };
}
