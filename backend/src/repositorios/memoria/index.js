// Repositorios en memoria, con las mismas funciones que los de Supabase.
// Se usan en las pruebas; los datos se pierden al reiniciar.
import { productosDemo } from '../../datos/productos-demo.js';
import { calcularEnvio, formatearNumeroPedido } from '../../dominio/catalogo.js';
import { errores } from '../../dominio/errores.js';

const copiar = (valor) => structuredClone(valor); // nunca se entregan referencias internas

export function crearRepositoriosMemoria({ productos = productosDemo() } = {}) {
  const estado = {
    productos: copiar(productos).map((p) => ({ fotos: {}, ...p })),
    pedidos: [],
    siguienteProductoId: Math.max(0, ...productos.map((p) => p.id)) + 1,
    siguientePedidoId: 1,
  };

  const buscarProducto = (id) => estado.productos.find((p) => p.id === Number(id));
  const conIdsDeVariante = (producto) => ({
    ...producto,
    variantes: producto.variantes.map((v) => ({ id: `${producto.slug}-${v.color}-${v.talla}`, ...v })),
  });

  const productosRepo = {
    async listar({ soloActivos = true } = {}) {
      return copiar(estado.productos.filter((p) => !soloActivos || p.activo));
    },

    async obtenerPorSlug(slug, { soloActivos = true } = {}) {
      const producto = estado.productos.find((p) => p.slug === slug && (!soloActivos || p.activo));
      return producto ? copiar(producto) : null;
    },

    async obtenerPorId(id) {
      const producto = buscarProducto(id);
      return producto ? copiar(producto) : null;
    },

    async existeSlug(slug, excluirId) {
      return estado.productos.some((p) => p.slug === slug && p.id !== Number(excluirId));
    },

    async crear(datos) {
      const producto = conIdsDeVariante({ id: estado.siguienteProductoId++, ...datos, fotos: {} });
      estado.productos.push(producto);
      return copiar(producto);
    },

    async reemplazar(id, datos) {
      const indice = estado.productos.findIndex((p) => p.id === Number(id));
      if (indice === -1) return null;
      // Conserva el id de las variantes que ya existían (talla + color)
      const actualizado = conIdsDeVariante({ id: Number(id), ...datos, fotos: estado.productos[indice].fotos });
      estado.productos[indice] = actualizado;
      return copiar(actualizado);
    },

    async actualizarCampos(id, cambios) {
      const producto = buscarProducto(id);
      if (!producto) return null;
      Object.assign(producto, cambios);
      return copiar(producto);
    },

    async actualizarStock(id, varianteId, stock) {
      const variante = buscarProducto(id)?.variantes.find((v) => v.id === varianteId);
      if (!variante) return null;
      variante.stock = stock;
      return copiar(variante);
    },

    /** En memoria no hay archivos: se guarda una URL ficticia para las pruebas */
    async guardarFoto(id, { color, vista, extension }) {
      const producto = buscarProducto(id);
      producto.fotos[color] = { ...producto.fotos[color], [vista]: `memoria://${id}/${color}-${vista}.${extension}` };
      return copiar(producto);
    },

    async eliminarFoto(id, color, vista) {
      const producto = buscarProducto(id);
      if (!producto?.fotos[color]?.[vista]) return null;
      delete producto.fotos[color][vista];
      if (Object.keys(producto.fotos[color]).length === 0) delete producto.fotos[color];
      return copiar(producto);
    },

    async tienePedidos(id) {
      return estado.pedidos.some((pedido) => pedido.items.some((item) => item.productoId === Number(id)));
    },

    async eliminar(id) {
      const antes = estado.productos.length;
      estado.productos = estado.productos.filter((p) => p.id !== Number(id));
      return estado.productos.length < antes;
    },
  };

  const pedidosRepo = {
    /**
     * Registra el pedido de forma atómica: primero valida TODO (existencia, estado y stock)
     * y solo si todo es correcto descuenta stock y guarda. Como JavaScript ejecuta este bloque
     * sin interrupciones (no hay await en medio), ningún otro pedido puede colarse.
     * En Supabase esto lo hará una función SQL dentro de una transacción.
     */
    async crear({ cliente, items }) {
      const lineas = [];
      const faltantes = [];

      for (const item of items) {
        const producto = estado.productos.find((p) => p.variantes.some((v) => v.id === item.varianteId));
        const variante = producto?.variantes.find((v) => v.id === item.varianteId);

        if (!producto || !producto.activo) {
          throw errores.conflicto('VARIANTE_NO_DISPONIBLE', 'Una de las camisetas ya no está disponible.', {
            varianteId: item.varianteId,
          });
        }
        if (variante.stock < item.cantidad) {
          faltantes.push({ varianteId: variante.id, solicitado: item.cantidad, disponible: variante.stock });
          continue;
        }
        lineas.push({ producto, variante, cantidad: item.cantidad });
      }

      if (faltantes.length > 0) {
        throw errores.conflicto('STOCK_INSUFICIENTE', 'No hay unidades suficientes para algunas camisetas.', faltantes);
      }

      // Precios vigentes del servidor (se ignora cualquier precio enviado por el navegador)
      const subtotal = lineas.reduce((suma, l) => suma + l.producto.precio * l.cantidad, 0);
      const envio = calcularEnvio(subtotal);

      for (const linea of lineas) linea.variante.stock -= linea.cantidad;

      const id = estado.siguientePedidoId++;
      const creadoEn = new Date();
      const pedido = {
        id,
        numero: formatearNumeroPedido(id, creadoEn),
        cliente,
        metodoPago: cliente.metodoPago,
        estado: 'confirmado',
        subtotal,
        envio,
        total: subtotal + envio,
        creadoEn: creadoEn.toISOString(),
        items: lineas.map((l) => ({
          productoId: l.producto.id,
          varianteId: l.variante.id,
          nombre: l.producto.nombre,
          color: l.variante.color,
          talla: l.variante.talla,
          cantidad: l.cantidad,
          precioUnitario: l.producto.precio,
        })),
      };
      estado.pedidos.push(pedido);
      return copiar(pedido);
    },

    async listar() {
      return copiar(estado.pedidos);
    },

    async buscarPorNumero(numero) {
      const pedido = estado.pedidos.find((p) => p.numero === numero);
      return pedido ? copiar(pedido) : null;
    },
  };

  return { productos: productosRepo, pedidos: pedidosRepo };
}

