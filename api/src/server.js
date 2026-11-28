// Arranque del servidor HTTP (local y Render). La API y el backend corren en el mismo proceso.
import { construirApp } from './construir.js';

const { app, config, origen } = construirApp();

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
