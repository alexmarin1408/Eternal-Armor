import { useState } from 'react';
import { supabase } from '../../lib/supabase.js';

const MINIMO = 8;

/**
 * Se muestra al volver desde el enlace del correo de recuperación.
 * Supabase ya abrió una sesión temporal; aquí se guarda la contraseña nueva.
 * Props: onListo (se llama cuando la contraseña quedó guardada)
 */
export default function FormularioNuevaClave({ onListo }) {
  const [datos, setDatos] = useState({ password: '', confirmacion: '' });
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  function alCambiar(evento) {
    setDatos({ ...datos, [evento.target.name]: evento.target.value });
  }

  async function alEnviar(evento) {
    evento.preventDefault();
    setError('');
    if (datos.password.length < MINIMO) {
      setError(`La contraseña debe tener al menos ${MINIMO} caracteres.`);
      return;
    }
    if (datos.password !== datos.confirmacion) {
      setError('Las contraseñas no coinciden.');
      return;
    }
    setEnviando(true);
    const { error: errorAuth } = await supabase.auth.updateUser({ password: datos.password });
    setEnviando(false);
    if (errorAuth) {
      setError(
        errorAuth.code === 'same_password'
          ? 'La contraseña nueva debe ser distinta de la anterior.'
          : 'No pudimos guardar la contraseña. Pide un enlace nuevo e inténtalo otra vez.',
      );
      return;
    }
    onListo();
  }

  return (
    <form className="panel login" onSubmit={alEnviar} noValidate aria-labelledby="clave-titulo">
      <h2 id="clave-titulo" className="resumen__titulo">Crear contraseña nueva</h2>
      <p className="login__ayuda">Elige una contraseña de al menos {MINIMO} caracteres.</p>
      <div className="campo">
        <label htmlFor="clave-nueva">Contraseña nueva</label>
        <input id="clave-nueva" name="password" type="password" autoComplete="new-password" value={datos.password} onChange={alCambiar} />
      </div>
      <div className="campo">
        <label htmlFor="clave-confirmacion">Repite la contraseña</label>
        <input id="clave-confirmacion" name="confirmacion" type="password" autoComplete="new-password" value={datos.confirmacion} onChange={alCambiar} />
      </div>
      {error && <p className="error error--bloque" role="alert">{error}</p>}
      <button className="boton" type="submit" disabled={enviando}>{enviando ? 'Guardando…' : 'Guardar contraseña'}</button>
      <button className="enlace-boton login__cambio" type="button" onClick={() => supabase.auth.signOut()}>Cancelar</button>
    </form>
  );
}
