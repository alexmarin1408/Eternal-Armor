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
const { servicios, verificarAdmin, origen } = crearBackend({ supabase: config.supabase });
const app = crearApp({ servicios, config, verificarAdmin });

app.listen(config.puerto, () => {
  console.log(`API de Eternal Armor en http://localhost:${config.puerto}/api`);
  console.log(`Orígenes permitidos (CORS): ${config.origenesPermitidos.join(', ')}`);
  if (origen === 'supabase') {
    console.log('Datos: Supabase PostgreSQL (persistentes).');
  } else {
    console.warn('Datos: EN MEMORIA. Define SUPABASE_URL y SUPABASE_SECRET_KEY en api/.env para usar Supabase.');
    console.warn('La administración responderá 503 hasta configurar Supabase.');
  }
});
