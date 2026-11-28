// Reglas de negocio de los pedidos.
import { validarCliente, validarArticulos } from '../dominio/validaciones.js';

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
  };
}
