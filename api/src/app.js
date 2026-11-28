import express from 'express';
import cors from 'cors';
import { rutasPublicas, rutasAdmin } from './rutas/index.js';
import { rutaNoEncontrada, manejarErrores } from './middlewares/errores.js';

/**
 * Construye la aplicación Express. Recibe los servicios del backend y el verificador de administradores
 * (inyección de dependencias): las pruebas pueden usar datos en memoria y un verificador falso.
 */
export function crearApp({ servicios, config, verificarAdmin = null }) {
  const app = express();
  app.disable('x-powered-by');

  // CORS: solo los orígenes configurados en CORS_ORIGINS pueden llamar la API desde el navegador
  app.use(
    cors({
      origin: (origen, responder) => responder(null, !origen || config.origenesPermitidos.includes(origen)),
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/salud', (_req, res) => res.json({ estado: 'ok', hora: new Date().toISOString() }));
  app.use('/api', rutasPublicas(servicios));
  app.use('/api/admin', rutasAdmin(servicios, verificarAdmin));

  app.use(rutaNoEncontrada);
  app.use(manejarErrores);
  return app;
}
