import { useState } from 'react';
import { supabase, urlRecuperacion } from '../../lib/supabase.js';

const CORREO_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Acceso del administrador con Supabase Auth.
 * Tiene dos modos: "entrar" (correo y contraseña) y "recuperar" (pedir el enlace por correo).
 */
export default function FormularioLogin() {
  const [modo, setModo] = useState('entrar');
  const [datos, setDatos] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');
  const [enviando, setEnviando] = useState(false);

  function alCambiar(evento) {
    setDatos({ ...datos, [evento.target.name]: evento.target.value });
  }

  function cambiarModo(nuevo) {
    setModo(nuevo);
    setError('');
    setAviso('');
  }

  async function entrar() {
    if (!datos.email.trim() || !datos.password) {
      setError('Escribe tu correo y tu contraseña.');
      return;
    }
    const { error: errorAuth } = await supabase.auth.signInWithPassword({
      email: datos.email.trim(),
      password: datos.password,
    });
    if (errorAuth) setError('Correo o contraseña incorrectos.');
    // Si funciona, useSesion recibe la nueva sesión y la página cambia sola
  }

  async function recuperar() {
    const email = datos.email.trim();
    if (!CORREO_VALIDO.test(email)) {
      setError('Escribe un correo válido.');
      return;
    }
    const { error: errorAuth } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: urlRecuperacion() });
    if (errorAuth?.status === 429) {
      setError('Ya se enviaron varios correos. Espera unos minutos e inténtalo de nuevo.');
      return;
    }
    // Mismo mensaje exista o no la cuenta, para no revelar qué correos están registrados
    setAviso(`Si ${email} tiene una cuenta, te llegará un enlace para crear una contraseña nueva. Revisa también la carpeta de spam.`);
  }

  async function alEnviar(evento) {
    evento.preventDefault();
    setError('');
    setAviso('');
    setEnviando(true);
    await (modo === 'entrar' ? entrar() : recuperar());
    setEnviando(false);
  }

  const recuperando = modo === 'recuperar';

  return (
    <form className="panel login" onSubmit={alEnviar} noValidate aria-labelledby="login-titulo">
      <h2 id="login-titulo" className="resumen__titulo">{recuperando ? 'Recuperar contraseña' : 'Iniciar sesión'}</h2>
      {recuperando && (
        <p className="login__ayuda">Escribe el correo de tu cuenta y te enviaremos un enlace para crear una contraseña nueva.</p>
      )}
      <div className="campo">
        <label htmlFor="login-email">Correo</label>
        <input id="login-email" name="email" type="email" autoComplete="username" value={datos.email} onChange={alCambiar} />
      </div>
      {!recuperando && (
        <div className="campo">
          <label htmlFor="login-password">Contraseña</label>
          <input id="login-password" name="password" type="password" autoComplete="current-password" value={datos.password} onChange={alCambiar} />
        </div>
      )}
      {error && <p className="error error--bloque" role="alert">{error}</p>}
      {aviso && <p className="aviso-exito" role="status">{aviso}</p>}
      <button className="boton" type="submit" disabled={enviando}>
        {recuperando ? (enviando ? 'Enviando…' : 'Enviar enlace') : (enviando ? 'Entrando…' : 'Entrar')}
      </button>
      <button className="enlace-boton login__cambio" type="button" onClick={() => cambiarModo(recuperando ? 'entrar' : 'recuperar')}>
        {recuperando ? '← Volver a iniciar sesión' : '¿Olvidaste tu contraseña?'}
      </button>
    </form>
  );
}
