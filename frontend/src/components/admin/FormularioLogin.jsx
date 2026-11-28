import { useState } from 'react';
import { supabase } from '../../lib/supabase.js';

/** Inicio de sesión del administrador con Supabase Auth (correo y contraseña) */
export default function FormularioLogin() {
  const [datos, setDatos] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  function alCambiar(evento) {
    setDatos({ ...datos, [evento.target.name]: evento.target.value });
  }

  async function alEnviar(evento) {
    evento.preventDefault();
    setError('');
    if (!datos.email.trim() || !datos.password) {
      setError('Escribe tu correo y tu contraseña.');
      return;
    }
    setEnviando(true);
    const { error: errorAuth } = await supabase.auth.signInWithPassword({
      email: datos.email.trim(),
      password: datos.password,
    });
    setEnviando(false);
    if (errorAuth) setError('Correo o contraseña incorrectos.');
    // Si funciona, useSesion recibe la nueva sesión y la página cambia sola
  }

  return (
    <form className="panel login" onSubmit={alEnviar} noValidate aria-labelledby="login-titulo">
      <h2 id="login-titulo" className="resumen__titulo">Iniciar sesión</h2>
      <div className="campo">
        <label htmlFor="login-email">Correo</label>
        <input id="login-email" name="email" type="email" autoComplete="username" value={datos.email} onChange={alCambiar} />
      </div>
      <div className="campo">
        <label htmlFor="login-password">Contraseña</label>
        <input id="login-password" name="password" type="password" autoComplete="current-password" value={datos.password} onChange={alCambiar} />
      </div>
      {error && <p className="error error--bloque" role="alert">{error}</p>}
      <button className="boton" type="submit" disabled={enviando}>{enviando ? 'Entrando…' : 'Entrar'}</button>
    </form>
  );
}
