export function crearControladorPedidos({ pedidos }) {
  return {
    // POST /api/pedidos
    async crear(req, res) {
      const pedido = await pedidos.crear(req.body);
      // Al cliente solo se le devuelve lo necesario para la confirmación
      res.status(201).json({
        datos: {
          numero: pedido.numero,
          subtotal: pedido.subtotal,
          envio: pedido.envio,
          total: pedido.total,
          metodoPago: pedido.metodoPago,
          creadoEn: pedido.creadoEn,
          items: pedido.items.map(({ nombre, color, talla, cantidad, precioUnitario }) => ({
            nombre,
            color,
            talla,
            cantidad,
            precioUnitario,
          })),
        },
      });
    },

    // POST /api/pedidos/consulta { numero, email }
    async consultar(req, res) {
      res.json({ datos: await pedidos.consultar(req.body) });
    },

    // GET /api/admin/pedidos
    async listar(_req, res) {
      res.json({ datos: await pedidos.listar() });
    },
  };
}
