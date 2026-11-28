// Controladores: traducen HTTP ↔ servicios. No contienen reglas de negocio.
// Express 5 envía automáticamente al manejador de errores lo que lance una función async.

export function crearControladorProductos({ productos }) {
  return {
    // GET /api/productos
    async listarPublicos(_req, res) {
      res.json({ datos: await productos.listarPublicos() });
    },

    // GET /api/productos/:slug
    async obtenerPublico(req, res) {
      res.json({ datos: await productos.obtenerPublico(req.params.slug) });
    },

    // GET /api/admin/productos
    async listarTodos(_req, res) {
      res.json({ datos: await productos.listarTodos() });
    },

    // GET /api/admin/productos/:id
    async obtenerPorId(req, res) {
      res.json({ datos: await productos.obtenerPorId(req.params.id) });
    },

    // POST /api/admin/productos
    async crear(req, res) {
      const creado = await productos.crear(req.body);
      res.status(201).location(`/api/productos/${creado.slug}`).json({ datos: creado });
    },

    // PUT /api/admin/productos/:id
    async reemplazar(req, res) {
      res.json({ datos: await productos.reemplazar(req.params.id, req.body) });
    },

    // PATCH /api/admin/productos/:id
    async actualizarParcial(req, res) {
      res.json({ datos: await productos.actualizarParcial(req.params.id, req.body) });
    },

    // PATCH /api/admin/productos/:id/variantes/:varianteId
    async actualizarStock(req, res) {
      res.json({ datos: await productos.actualizarStock(req.params.id, req.params.varianteId, req.body.stock) });
    },

    // DELETE /api/admin/productos/:id
    async retirar(req, res) {
      res.json({ datos: await productos.retirar(req.params.id) });
    },
  };
}
