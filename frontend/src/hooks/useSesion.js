import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';

/** Sesión actual de Supabase Auth. Se actualiza al iniciar o cerrar sesión y al renovar el token. */
export function useSesion() {
  const [sesion, setSesion] = useState(null);
  const [cargando, setCargando] = useState(Boolean(supabase));

  useEffect(() => {
    if (!supabase) return undefined;
    supabase.auth.getSession().then(({ data }) => {
      setSesion(data.session);
      setCargando(false);
    });
    const { data } = supabase.auth.onAuthStateChange((_evento, nueva) => setSesion(nueva));
    return () => data.subscription.unsubscribe();
  }, []);

  return { sesion, cargando };
}
