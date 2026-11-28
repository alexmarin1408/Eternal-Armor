// Arranque del servidor HTTP. La API y el backend corren en el mismo proceso.
import { crearBackend } from '@eternal-armor/backend';
import { crearApp } from './app.js';
import { leerConfig } from './config.js';

// Carga api/.env si existe (Node 20.12+). En producción las variables vienen del proveedor.
try {
  process.loadEnvFile(new URL('../.env', import.meta.url));
} catch {
  // sin archivo .env: se usan las variables del entorno
}

const config = leerConfig();
const { servicios } = crearBackend();
const app = crearApp({ servicios, config });

app.listen(config.puerto, () => {
  console.log(`API de Eternal Armor en http://localhost:${config.puerto}/api`);
  console.log(`Orígenes permitidos (CORS): ${config.origenesPermitidos.join(', ')}`);
  if (!config.tokenAdmin) console.warn('API_ADMIN_TOKEN no está definido: la administración responderá 403.');
});
