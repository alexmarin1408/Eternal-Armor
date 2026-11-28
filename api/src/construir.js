// Arma la aplicación completa (configuración + backend + Express).
// La usan los dos puntos de entrada: src/server.js (local y Render) e index.js (Vercel).
import { crearBackend } from '@eternal-armor/backend';
import { crearApp } from './app.js';
import { leerConfig } from './config.js';

// Carga api/.env si existe (Node 20.12+). En producción las variables vienen del proveedor.
try {
  process.loadEnvFile(new URL('../.env', import.meta.url));
} catch {
  // sin archivo .env: se usan las variables del entorno
}

export function construirApp() {
  const config = leerConfig();
  const { servicios, verificarAdmin, origen } = crearBackend({ supabase: config.supabase });
  const app = crearApp({ servicios, config, verificarAdmin });
  return { app, config, origen };
}
