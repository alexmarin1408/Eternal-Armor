// Reglas de negocio de los pedidos.
import { validarCliente, validarArticulos } from '../dominio/validaciones.js';
import { errores } from '../dominio/errores.js';

export function crearServicioPedidos({ pedidos }) {
  return {
    /**
     * Crea un pedido de demostración (sin cobro).
     * El navegador solo envía qué variantes y cuántas; el precio, el envío y el total
     * se calculan en el servidor con los precios vigentes.
     */
    async crear(datos = {}) {
      const cliente = validarCliente(datos.cliente);
      const items = validarArticulos(datos.items);
      return pedidos.crear({ cliente, items });
    },

    listar: () => pedidos.listar(),

    /**
     * Seguimiento para el cliente: exige el número Y el correo del pedido.
     * Si algo no coincide se responde lo mismo (404), para no revelar qué pedidos existen.
     * Solo se devuelven datos del pedido, no datos personales.
     */
    async consultar(datos = {}) {
      const numero = String(datos.numero ?? '').trim().toUpperCase();
      const email = String(datos.email ?? '').trim().toLowerCase();
      if (!/^EA-\d{8}-\d{6}$/.test(numero) || !email) {
        throw errores.validacion({ numero: 'Escribe el número de pedido (EA-AAAAMMDD-000000) y tu correo.' });
      }
      const pedido = await pedidos.buscarPorNumero(numero);
      if (!pedido || pedido.cliente.email.toLowerCase() !== email) {
        throw errores.noEncontrado('No encontramos un pedido con ese número y correo.');
      }
      return {
        numero: pedido.numero,
        estado: pedido.estado,
        creadoEn: pedido.creadoEn,
        total: pedido.total,
        metodoPago: pedido.metodoPago ?? null,
        ciudad: pedido.cliente.ciudad,
        unidades: pedido.items.reduce((suma, item) => suma + item.cantidad, 0),
      };
    },
  };
}
