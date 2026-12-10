import { useEffect, useRef, useState } from 'react';
import { consultarPedido } from '../lib/api.js';
import { formatearCOP } from '../lib/utilidades.js';
import { METODOS_PAGO } from '../lib/datos.js';
import { WHATSAPP, CORREO, ENVIOS_Y_DEVOLUCIONES, PREGUNTAS, ESTADOS_PEDIDO } from '../lib/ayuda.js';

const OPCIONES = [
  { id: 'seguimiento', titulo: 'Seguimiento de pedidos' },
  { id: 'devoluciones', titulo: 'Envíos y devoluciones' },
  { id: 'preguntas', titulo: 'Preguntas frecuentes' },
];

const formatoFecha = new Intl.DateTimeFormat('es-CO', { dateStyle: 'long' });

/** Formulario de seguimiento: número de pedido + correo → estado del pedido */
function Seguimiento() {
  const [datos, setDatos] = useState({ numero: '', email: '' });
  const [estado, setEstado] = useState({ cargando: false, pedido: null, error: '' });

  const cambiar = (evento) => setDatos({ ...datos, [evento.target.name]: evento.target.value });

  async function consultar(evento) {
    evento.preventDefault();
    if (!datos.numero.trim() || !datos.email.trim()) {
      setEstado({ cargando: false, pedido: null, error: 'Escribe el número de pedido y el correo con el que compraste.' });
      return;
    }
    setEstado({ cargando: true, pedido: null, error: '' });
    try {
      const pedido = await consultarPedido(datos.numero.trim(), datos.email.trim());
      setEstado({ cargando: false, pedido, error: '' });
    } catch (error) {
      setEstado({ cargando: false, pedido: null, error: error.message });
    }
  }

  const { pedido } = estado;
  return (
    <form className="ayuda__form" onSubmit={consultar} noValidate>
      <p>Escribe el número que recibiste al comprar y el correo del pedido.</p>
      <div className="campo">
        <label htmlFor="ayuda-numero">Número de pedido</label>
        <input id="ayuda-numero" name="numero" value={datos.numero} onChange={cambiar} placeholder="EA-20261210-000001" autoComplete="off" />
      </div>
      <div className="campo">
        <label htmlFor="ayuda-email">Correo</label>
        <input id="ayuda-email" name="email" type="email" value={datos.email} onChange={cambiar} autoComplete="email" />
      </div>
      <button className="boton" type="submit" disabled={estado.cargando}>
        {estado.cargando ? 'Consultando…' : 'Rastrear'}
      </button>
      <div role="status" aria-live="polite">
        {estado.error && <p className="error error--bloque">{estado.error}</p>}
        {pedido && (
          <dl className="ayuda__pedido">
            <dt>Pedido</dt><dd>{pedido.numero}</dd>
            <dt>Estado</dt><dd>{ESTADOS_PEDIDO[pedido.estado] ?? pedido.estado}</dd>
            <dt>Fecha</dt><dd>{formatoFecha.format(new Date(pedido.creadoEn))}</dd>
            <dt>Envío a</dt><dd>{pedido.ciudad}</dd>
            <dt>Total</dt><dd>{formatearCOP(pedido.total)} · {pedido.unidades} {pedido.unidades === 1 ? 'unidad' : 'unidades'}</dd>
            {pedido.metodoPago && <><dt>Pago</dt><dd>{METODOS_PAGO[pedido.metodoPago]?.nombre}</dd></>}
          </dl>
        )}
      </div>
    </form>
  );
}

/**
 * Burbuja flotante de ayuda (abajo a la derecha), como la de las tiendas en línea.
 * Abre un panel con seguimiento de pedidos, envíos y devoluciones, preguntas frecuentes y WhatsApp.
 */
export default function BurbujaAyuda() {
  const [abierta, setAbierta] = useState(false);
  const [vista, setVista] = useState(null); // null: menú principal
  const boton = useRef(null);
  const panel = useRef(null);

  function cerrar() {
    setAbierta(false);
    setVista(null);
    boton.current?.focus();
  }

  // Escape cierra el panel
  useEffect(() => {
    if (!abierta) return;
    const alPresionar = (evento) => evento.key === 'Escape' && cerrar();
    document.addEventListener('keydown', alPresionar);
    return () => document.removeEventListener('keydown', alPresionar);
  }, [abierta]);

  // Al abrir el panel o cambiar de sección, el foco va a su título
  useEffect(() => {
    if (abierta) panel.current?.querySelector('h2')?.focus();
  }, [abierta, vista]);

  const opcion = OPCIONES.find((o) => o.id === vista);
  const enlaceWhatsApp = `https://wa.me/${WHATSAPP.numero}?text=${encodeURIComponent(WHATSAPP.mensaje)}`;

  return (
    <div className="ayuda">
      {abierta && (
        <section ref={panel} className="ayuda__panel" id="ayuda-panel" aria-labelledby="ayuda-titulo">
          {opcion ? (
            <>
              <button type="button" className="ayuda__volver enlace-boton" onClick={() => setVista(null)}>← Volver</button>
              <h2 id="ayuda-titulo" className="ayuda__titulo" tabIndex="-1">{opcion.titulo}</h2>
              {vista === 'seguimiento' && <Seguimiento />}
              {vista === 'devoluciones' && (
                <div className="ayuda__texto">
                  {ENVIOS_Y_DEVOLUCIONES.map((parrafo) => <p key={parrafo}>{parrafo}</p>)}
                  <a className="boton boton--contorno" href={`mailto:${CORREO}?subject=Cambio o devolución`}>Escríbenos</a>
                </div>
              )}
              {vista === 'preguntas' && (
                <div className="ayuda__preguntas">
                  {PREGUNTAS.map(({ pregunta, respuesta }) => (
                    <details key={pregunta}>
                      <summary>{pregunta}</summary>
                      <p>{respuesta}</p>
                    </details>
                  ))}
                </div>
              )}
            </>
          ) : (
            <>
              <svg className="ayuda__icono" aria-hidden="true" viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
                <path d="M4 5h16v10H9l-5 4V5Z" />
                <path d="M8 9h8M8 12h5" strokeLinecap="round" />
              </svg>
              <h2 id="ayuda-titulo" className="ayuda__titulo" tabIndex="-1">¿En qué te podemos ayudar?</h2>
              <ul className="ayuda__opciones">
                {OPCIONES.map((o) => (
                  <li key={o.id}>
                    <button type="button" className="ayuda__opcion" onClick={() => setVista(o.id)}>{o.titulo}</button>
                  </li>
                ))}
                <li>
                  <a className="ayuda__opcion ayuda__opcion--whatsapp" href={enlaceWhatsApp} target="_blank" rel="noopener noreferrer">
                    <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.4-.2Z" />
                    </svg>
                    Ir a WhatsApp<span className="visually-hidden"> (se abre en otra pestaña)</span>
                  </a>
                  {WHATSAPP.esEjemplo && <p className="ayuda__nota">Número de ejemplo: {WHATSAPP.visible}</p>}
                </li>
              </ul>
            </>
          )}
        </section>
      )}

      <button
        ref={boton}
        type="button"
        className={abierta ? 'ayuda__burbuja ayuda__burbuja--abierta' : 'ayuda__burbuja'}
        aria-expanded={abierta}
        aria-controls="ayuda-panel"
        aria-label={abierta ? 'Cerrar ayuda' : 'Abrir ayuda: pedidos, devoluciones y preguntas'}
        onClick={() => (abierta ? cerrar() : setAbierta(true))}
      >
        {abierta ? (
          <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        ) : (
          <svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
            <path d="M4 5h16v10H9l-5 4V5Z" />
            <path d="M8 9h8M8 12h5" strokeLinecap="round" />
          </svg>
        )}
      </button>
    </div>
  );
}
