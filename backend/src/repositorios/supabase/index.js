// Repositorios sobre Supabase PostgreSQL (etapa 5).
// Misma interfaz que los repositorios en memoria: los servicios y la API no cambian.
// Usa la clave SECRETA del servidor (rol service_role): solo se crea dentro de la API, nunca en el navegador.
import { createClient } from '@supabase/supabase-js';
import { errores } from '../../dominio/errores.js';

const COLUMNAS_PRODUCTO =
  'id, slug, nombre, descripcion, precio, corte, estampado, nuevo, destacado, activo, product_variants (id, color, talla, stock), product_images (color, vista, ruta)';

// Bucket de Supabase Storage con las fotos (público para leer; solo la API escribe)
const BUCKET = 'productos';

/** Fila de la base de datos → objeto que expone la API. fotos: { negro: { frente: url, espalda: url } } */
function aProducto(fila, urlPublica) {
  const { product_variants: variantes = [], product_images: imagenes = [], ...producto } = fila;
  const fotos = {};
  for (const imagen of imagenes) {
    fotos[imagen.color] = { ...fotos[imagen.color], [imagen.vista]: urlPublica(imagen.ruta) };
  }
  return {
    ...producto,
    fotos,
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

const COLUMNAS_PEDIDO =
  'id, numero, cliente_nombre, cliente_apellido, cliente_email, cliente_telefono, tipo_documento, documento, departamento, ciudad, barrio, direccion, info_adicional, metodo_pago, subtotal, envio, total, estado, creado_en, order_items (product_id, variant_id, nombre_producto, color, talla, cantidad, precio_unitario)';

/** Fila de orders (con sus artículos) → objeto pedido de la API */
function aPedido(f) {
  return {
    id: f.id,
    numero: f.numero,
    cliente: {
      nombre: f.cliente_nombre,
      apellido: f.cliente_apellido,
      email: f.cliente_email,
      telefono: f.cliente_telefono,
      tipoDocumento: f.tipo_documento,
      documento: f.documento,
      departamento: f.departamento,
      ciudad: f.ciudad,
      barrio: f.barrio,
      direccion: f.direccion,
      infoAdicional: f.info_adicional,
    },
    metodoPago: f.metodo_pago,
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
      };
}

export function crearRepositoriosSupabase(cliente) {
  const almacen = cliente.storage.from(BUCKET);
  const urlPublica = (ruta) => almacen.getPublicUrl(ruta).data.publicUrl;
  const aProductoConFotos = (fila) => aProducto(fila, urlPublica);

  /** Borra archivos del bucket. Si falla, se registra y se sigue: un archivo huérfano no rompe la tienda. */
  async function borrarArchivos(rutas) {
    if (rutas.length === 0) return;
    const { error } = await almacen.remove(rutas);
    if (error) console.error('No se pudieron borrar fotos del almacenamiento:', error.message);
  }

  const productos = {
    async listar({ soloActivos = true } = {}) {
      let consulta = cliente.from('products').select(COLUMNAS_PRODUCTO).order('id');
      if (soloActivos) consulta = consulta.eq('activo', true);
      return datosOError(await consulta).map(aProductoConFotos);
    },

    async obtenerPorSlug(slug, { soloActivos = true } = {}) {
      let consulta = cliente.from('products').select(COLUMNAS_PRODUCTO).eq('slug', slug);
      if (soloActivos) consulta = consulta.eq('activo', true);
      const fila = datosOError(await consulta.maybeSingle());
      return fila ? aProductoConFotos(fila) : null;
    },

    async obtenerPorId(id) {
      const fila = datosOError(await cliente.from('products').select(COLUMNAS_PRODUCTO).eq('id', id).maybeSingle());
      return fila ? aProductoConFotos(fila) : null;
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

    /**
     * Sube la foto a Storage y guarda su ruta. Si ese color y vista ya tenía foto, la reemplaza
     * y borra el archivo anterior. Cada archivo tiene un nombre nuevo para que el navegador no
     * muestre la versión vieja guardada en caché.
     */
    async guardarFoto(id, { color, vista, tipo, extension, contenido }) {
      const ruta = `${id}/${color}-${vista}-${Date.now()}.${extension}`;
      const subida = await almacen.upload(ruta, contenido, { contentType: tipo, cacheControl: '31536000', upsert: false });
      if (subida.error) throw new Error(`Supabase Storage: ${subida.error.message}`);

      const anterior = datosOError(
        await cliente.from('product_images').select('ruta').eq('product_id', id).eq('color', color).eq('vista', vista).maybeSingle()
      );
      const { error } = await cliente
        .from('product_images')
        .upsert({ product_id: id, color, vista, ruta }, { onConflict: 'product_id,color,vista' });
      if (error) {
        await borrarArchivos([ruta]);
        throw traducirError(error);
      }
      if (anterior) await borrarArchivos([anterior.ruta]);
      return this.obtenerPorId(id);
    },

    async eliminarFoto(id, color, vista) {
      const filas = datosOError(
        await cliente.from('product_images').delete().eq('product_id', id).eq('color', color).eq('vista', vista).select('ruta')
      );
      if (filas.length === 0) return null;
      await borrarArchivos(filas.map((f) => f.ruta));
      return this.obtenerPorId(id);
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
      // Las filas de product_images se borran en cascada; los archivos hay que quitarlos aparte
      const fotos = datosOError(await cliente.from('product_images').select('ruta').eq('product_id', id));
      const filas = datosOError(await cliente.from('products').delete().eq('id', id).select('id'));
      if (filas.length > 0) await borrarArchivos(fotos.map((f) => f.ruta));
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
        await cliente.from('orders').select(COLUMNAS_PEDIDO).order('id', { ascending: false }).limit(100)
      );
      return filas.map(aPedido);
    },

    async buscarPorNumero(numero) {
      const fila = datosOError(await cliente.from('orders').select(COLUMNAS_PEDIDO).eq('numero', numero).maybeSingle());
      return fila ? aPedido(fila) : null;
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

