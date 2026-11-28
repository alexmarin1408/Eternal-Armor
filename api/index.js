// Punto de entrada para Vercel: exporta la app de Express y Vercel la ejecuta como función.
// (Vercel detecta Express por este archivo; en local se usa src/server.js con app.listen.)
import 'express';
import { construirApp } from './src/construir.js';

const { app, origen } = construirApp();
if (origen !== 'supabase') console.warn('API sin Supabase: revisa SUPABASE_URL y SUPABASE_SECRET_KEY en Vercel.');

export default app;
