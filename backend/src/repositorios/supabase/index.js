// Repositorios sobre Supabase PostgreSQL (etapa 5).
// Misma interfaz que los repositorios en memoria: los servicios y la API no cambian.
// Usa la clave SECRETA del servidor (rol service_role): solo se crea dentro de la API, nunca en el navegador.
import { createClient } from '@supabase/supabase-js';
import { errores } from '../../dominio/errores.js';

const COLUMNAS_PRODUCTO =
  'id, slug, nombre, descripcion, precio, corte, estampado, nuevo, destacado, activo, product_variants (id, color, talla, stock)';

/** Fila de la base de datos → objeto que expone la API */
function aProducto(fila) {
  const { product_variants: variantes = [], ...producto } = fila;
  return {
    ...producto,
    variantes: [...variantes]
      .sort((a, b) => a.id - b.id) // orden de creación: conserva el orden de colores y tallas
      .map((v) => ({ id: String(v.id), color: v.color, talla: v.talla, stock: v.stock })),
  };
}

/** Convierte errores de Supabase/PostgreSQL en errores de la aplicación */
function traducirError(error) {
  if (!error) return null;
  if (error.code === '23505') return errores.conflicto('SLUG_DUPLICADO', 'Ya existe una camiseta con ese nombre o slug.');
  if (error.code === '23503') return errores.conflicto('EN_USO', 'El registro está asociado a pedidos.');
  if (error.code === '23514') return errores.validacion({ datos: 'Los datos no cumplen las reglas de la base de datos.' });
  if (error.code === 'P0001') {
    switch (error.message) {
      case 'STOCK_INSUFICIENTE':
        return errores.conflicto('STOCK_INSUFICIENTE', 'No hay unidades suficientes para algunas camisetas.', JSON.parse(error.details));
      case 'VARIANTE_NO_DISPONIBLE':
        return errores.conflicto('VARIANTE_NO_DISPONIBLE', 'Una de las camisetas ya no está disponible.', { varianteId: error.details });
      case 'NO_ENCONTRADO':
        return errores.noEncontrado('La camiseta no existe.');
      default:
        return errores.validacion({ items: error.message });
    }
  }
  // Error inesperado: se conserva el original para el registro del servidor
  const inesperado = new Error(`Supabase: ${error.message}`);
  inesperado.causa = error;
  return inesperado;
}

/** Lanza el error traducido si la consulta falló; si no, devuelve los datos */
function datosOError({ data, error }) {
  if (error) throw traducirError(error);
  return data;
}

export function crearClienteSupabase({ url, claveSecreta }) {
  return createClient(url, claveSecreta, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function crearRepositoriosSupabase(cliente) {
  const productos = {
    async listar({ soloActivos = true } = {}) {
      let consulta = cliente.from('products').select(COLUMNAS_PRODUCTO).order('id');
      if (soloActivos) consulta = consulta.eq('activo', true);
      return datosOError(await consulta).map(aProducto);
    },

    async obtenerPorSlug(slug, { soloActivos = true } = {}) {
      let consulta = cliente.from('products').select(COLUMNAS_PRODUCTO).eq('slug', slug);
      if (soloActivos) consulta = consulta.eq('activo', true);
      const fila = datosOError(await consulta.maybeSingle());
      return fila ? aProducto(fila) : null;
    },

    async obtenerPorId(id) {
      const fila = datosOError(await cliente.from('products').select(COLUMNAS_PRODUCTO).eq('id', id).maybeSingle());
      return fila ? aProducto(fila) : null;
    },

    async existeSlug(slug, excluirId) {
      let consulta = cliente.from('products').select('id', { count: 'exact', head: true }).eq('slug', slug);
      if (excluirId) consulta = consulta.neq('id', excluirId);
      const { count, error } = await consulta;
      if (error) throw traducirError(error);
      return count > 0;
    },

    /** Producto + variantes en una sola transacción (función SQL guardar_producto) */
    async crear(datos) {
      const id = datosOError(await cliente.rpc('guardar_producto', { p_id: null, p_datos: datos }));
      return this.obtenerPorId(id);
    },

    async reemplazar(id, datos) {
      datosOError(await cliente.rpc('guardar_producto', { p_id: id, p_datos: datos }));
      return this.obtenerPorId(id);
    },

    async actualizarCampos(id, cambios) {
      const filas = datosOError(await cliente.from('products').update(cambios).eq('id', id).select('id'));
      return filas.length > 0 ? this.obtenerPorId(id) : null;
    },

    async actualizarStock(id, varianteId, stock) {
      if (!/^\d+$/.test(String(varianteId))) return null;
      const fila = datosOError(
        await cliente
          .from('product_variants')
          .update({ stock })
          .eq('id', varianteId)
          .eq('product_id', id)
          .select('id, color, talla, stock')
          .maybeSingle()
      );
      return fila ? { ...fila, id: String(fila.id) } : null;
    },

    async tienePedidos(id) {
      const { count, error } = await cliente
        .from('order_items')
        .select('id', { count: 'exact', head: true })
        .eq('product_id', id);
      if (error) throw traducirError(error);
      return count > 0;
    },

    async eliminar(id) {
      const filas = datosOError(await cliente.from('products').delete().eq('id', id).select('id'));
      return filas.length > 0;
    },
  };

  const pedidos = {
    /** Validación de stock, cálculo del total, registro y descuento en una transacción (función SQL) */
    async crear({ cliente: datosCliente, items }) {
      // Ids que no son numéricos (por ejemplo, de un carrito guardado antes de la etapa 5) no existen
      const invalido = items.find((item) => !/^\d+$/.test(item.varianteId));
      if (invalido) {
        throw errores.conflicto('VARIANTE_NO_DISPONIBLE', 'Una de las camisetas ya no está disponible.', {
          varianteId: invalido.varianteId,
        });
      }
      return datosOError(await cliente.rpc('crear_pedido', { p_cliente: datosCliente, p_items: items }));
    },

    async listar() {
      const filas = datosOError(
        await cliente
          .from('orders')
          .select('id, numero, cliente_nombre, cliente_email, cliente_telefono, ciudad, direccion, subtotal, envio, total, estado, creado_en, order_items (product_id, variant_id, nombre_producto, color, talla, cantidad, precio_unitario)')
          .order('id', { ascending: false })
          .limit(100)
      );
      return filas.map((f) => ({
        id: f.id,
        numero: f.numero,
        cliente: { nombre: f.cliente_nombre, email: f.cliente_email, telefono: f.cliente_telefono, ciudad: f.ciudad, direccion: f.direccion },
        subtotal: f.subtotal,
        envio: f.envio,
        total: f.total,
        estado: f.estado,
        creadoEn: f.creado_en,
        items: f.order_items.map((i) => ({
          productoId: i.product_id,
          varianteId: String(i.variant_id),
          nombre: i.nombre_producto,
          color: i.color,
          talla: i.talla,
          cantidad: i.cantidad,
          precioUnitario: i.precio_unitario,
        })),
      }));
    },
  };

  return { productos, pedidos };
}

/**
 * Verifica el token de sesión de Supabase Auth que envía el navegador y exige rol de administrador.
 * El rol se guarda en app_metadata (solo el servidor puede cambiarlo; el usuario no).
 */
export function crearVerificadorAdmin(cliente) {
  return async function verificarAdmin(token) {
    const { data, error } = await cliente.auth.getUser(token);
    if (error || !data?.user) throw errores.noAutenticado('La sesión no es válida o expiró. Inicia sesión de nuevo.');
    if (data.user.app_metadata?.role !== 'admin') throw errores.prohibido('Tu cuenta no tiene rol de administrador.');
    return { id: data.user.id, email: data.user.email };
  };
}

