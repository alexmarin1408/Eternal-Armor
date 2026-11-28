// Cliente de Supabase en el navegador: SOLO para la sesión del administrador
// (iniciar y cerrar sesión, y recuperar la contraseña).
// Usa la URL y la clave PUBLICABLE (pública por diseño). Los datos se leen y escriben siempre por la API.
import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const clavePublicable = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export const supabaseConfigurado = Boolean(url && clavePublicable);

// El enlace del correo de recuperación vuelve con "type=recovery" en el hash de la URL.
// Se lee ANTES de crear el cliente, porque el cliente limpia el hash al procesar la sesión.
export const vieneDeRecuperacion =
  typeof window !== 'undefined' && window.location.hash.includes('type=recovery');

export const supabase = supabaseConfigurado ? createClient(url, clavePublicable) : null;

/** Ruta a la que vuelve el enlace del correo de recuperación */
export const urlRecuperacion = () => `${window.location.origin}/admin`;
