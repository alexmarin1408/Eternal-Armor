import { useEffect, useState } from 'react';
import { supabase, vieneDeRecuperacion } from '../lib/supabase.js';

/**
 * Sesión actual de Supabase Auth. Se actualiza al iniciar o cerrar sesión y al renovar el token.
 * `recuperando` es true cuando se entró desde el enlace de "recuperar contraseña":
 * en ese caso hay sesión, pero primero se debe elegir una contraseña nueva.
 */
export function useSesion() {
  const [sesion, setSesion] = useState(null);
  const [cargando, setCargando] = useState(Boolean(supabase));
  const [recuperando, setRecuperando] = useState(vieneDeRecuperacion);

  useEffect(() => {
    if (!supabase) return undefined;
    supabase.auth.getSession().then(({ data }) => {
      setSesion(data.session);
      setCargando(false);
    });
    const { data } = supabase.auth.onAuthStateChange((evento, nueva) => {
      if (evento === 'PASSWORD_RECOVERY') setRecuperando(true);
      if (evento === 'SIGNED_OUT') setRecuperando(false);
      setSesion(nueva);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  return { sesion, cargando, recuperando, terminarRecuperacion: () => setRecuperando(false) };
}
