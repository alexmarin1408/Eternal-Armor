// Cliente de Supabase en el navegador: SOLO para iniciar y cerrar la sesión del administrador.
// Usa la URL y la clave PUBLICABLE (pública por diseño). Los datos se leen y escriben siempre por la API.
import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const clavePublicable = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export const supabaseConfigurado = Boolean(url && clavePublicable);

export const supabase = supabaseConfigurado ? createClient(url, clavePublicable) : null;
