import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Estado from '../components/Estado.jsx';
import { useTitulo } from '../hooks/useTitulo.js';
import { crearPedido } from '../lib/api.js';
import { formatearCOP, nombreColor, usarImagenGenerica } from '../lib/utilidades.js';
import { calcularSubtotal, calcularEnvio, contarArticulos } from '../lib/carrito.js';
import { TIPOS_DOCUMENTO, METODOS_PAGO, DEPARTAMENTOS } from '../lib/datos.js';
import { validarIdentificacion, validarEnvio, validarPago, limpiarDocumento } from '../lib/validacion.js';

const CLAVE_DATOS = 'eternal-armor:checkout';

const VACIO = {
  email: '', nombre: '', apellido: '', telefono: '', tipoDocumento: '', documento: '',
  departamento: '', ciudad: '', barrio: '', direccion: '', infoAdicional: '',
  metodoPago: '',
};

// Los tres pasos, en orden. Cada uno sabe validar sus propios campos.
const PASOS = [
  { id: 'identificacion', titulo: 'Identificación', validar: validarIdentificacion, boton: 'Ir a envío' },
  { id: 'envio', titulo: 'Envío', validar: validarEnvio, boton: 'Ir a pago' },
  { id: 'pago', titulo: 'Pago', validar: validarPago, boton: 'Comprar ahora' },
];

/** Datos guardados en la pestaña: si el cliente recarga, no tiene que escribir todo otra vez */
function leerDatos() {
  try {
    return { ...VACIO, ...JSON.parse(sessionStorage.getItem(CLAVE_DATOS)) };
  } catch {
    return VACIO;
  }
}

/**
 * Checkout en tres pasos (Identificación → Envío → Pago), con el resumen de compra al lado.
 * Props: articulos, onCambiarCantidad, onEliminar, onVaciar
 */
export default function Checkout({ articulos, onCambiarCantidad, onEliminar, onVaciar }) {
  useTitulo('Finalizar compra');
  const navigate = useNavigate();
  const [datos, setDatos] = useState(leerDatos);
  const [paso, setPaso] = useState(0); // índice del paso abierto
  const [completados, setCompletados] = useState(0); // cuántos pasos ya se validaron
  const [errores, setErrores] = useState({});
  const [enviando, setEnviando] = useState(false);
  const [errorServidor, setErrorServidor] = useState('');
  const titulos = useRef([]);
  const formulario = useRef(null);
  const pasoAnterior = useRef(0);

  const subtotal = calcularSubtotal(articulos);
  const envio = calcularEnvio(subtotal);

  useEffect(() => {
    try {
      sessionStorage.setItem(CLAVE_DATOS, JSON.stringify(datos));
    } catch {
      // almacenamiento bloqueado: los datos siguen en memoria
    }
  }, [datos]);

  // Al cambiar de paso, el foco va a su título (útil con teclado y lector de pantalla)
  useEffect(() => {
    if (pasoAnterior.current !== paso) titulos.current[paso]?.focus();
    pasoAnterior.current = paso;
  }, [paso]);

  if (articulos.length === 0) {
    return (
      <main id="contenido" className="contenedor seccion">
        <Estado titulo="Tu bolsa está vacía">
          <p>Agrega una camiseta para continuar con la compra.</p>
          <Link className="boton" to="/camisetas">Ver camisetas</Link>
        </Estado>
      </main>
    );
  }

  function alCambiar(evento) {
    const { name, value } = evento.target;
    const nuevos = { ...datos, [name]: value };
    setDatos(nuevos);
    // Si el campo tenía error, se revisa de nuevo mientras se corrige
    if (errores[name]) setErrores((anterior) => ({ ...anterior, [name]: PASOS[paso].validar(nuevos)[name] }));
  }

  function enfocar(campo) {
    const elemento = formulario.current?.elements[campo];
    // Un grupo de radios llega como lista: se enfoca la primera opción
    (elemento instanceof RadioNodeList ? elemento[0] : elemento)?.focus();
  }

  function abrirPaso(indice) {
    setErrores({});
    setErrorServidor('');
    setPaso(indice);
  }

  async function alEnviar(evento) {
    evento.preventDefault();
    if (enviando) return; // evita pedidos duplicados por doble clic
    setErrorServidor('');

    const encontrados = PASOS[paso].validar(datos);
    setErrores(encontrados);
    const primero = Object.keys(encontrados)[0];
    if (primero) return enfocar(primero);

    if (paso < PASOS.length - 1) {
      setCompletados((actual) => Math.max(actual, paso + 1));
      setPaso(paso + 1);
      return;
    }
    await confirmar();
  }

  /**
   * POST /pedidos. Si falla, el mensaje se muestra en el paso de pago.
   * Si falta stock, la bolsa se ajusta a las unidades que el servidor dice que quedan.
   */
  async function confirmar() {
    setEnviando(true);
    const cliente = { ...datos, documento: limpiarDocumento(datos.documento) };
    try {
      const pedido = await crearPedido(cliente, articulos);
      sessionStorage.removeItem(CLAVE_DATOS);
      navigate('/pedido-confirmado', { replace: true, state: { pedido, cliente } });
      onVaciar();
    } catch (error) {
      let mensaje = error.message;
      if (error.codigo === 'STOCK_INSUFICIENTE' && Array.isArray(error.detalles)) {
        for (const faltante of error.detalles) onCambiarCantidad(faltante.varianteId, faltante.disponible);
        mensaje = 'Algunas camisetas ya no tienen las unidades que pediste. Ajustamos tu bolsa; revisa el resumen y confirma de nuevo.';
      }
      if (error.codigo === 'VARIANTE_NO_DISPONIBLE' && error.detalles?.varianteId) {
        onEliminar(String(error.detalles.varianteId));
        mensaje = 'Una camiseta de tu bolsa ya no está disponible y la quitamos. Revisa el resumen y confirma de nuevo.';
      }
      // El servidor valida de nuevo: si encuentra errores, se abre el primer paso que los tenga
      if (error.codigo === 'VALIDACION' && error.detalles) {
        const indice = PASOS.findIndex((p) => Object.keys(p.validar(VACIO)).some((campo) => error.detalles[campo]));
        if (indice >= 0) {
          setPaso(indice);
          setErrores(error.detalles);
        }
      }
      setErrorServidor(mensaje);
      setEnviando(false);
    }
  }

  function propsDeCampo(nombre) {
    return {
      id: nombre,
      name: nombre,
      value: datos[nombre],
      onChange: alCambiar,
      'aria-invalid': errores[nombre] ? 'true' : 'false',
      'aria-describedby': `error-${nombre}`,
    };
  }

  function campo(nombre, etiqueta, propsExtra = {}) {
    return (
      <div className="campo">
        <label htmlFor={nombre}>{etiqueta}</label>
        <input {...propsDeCampo(nombre)} type="text" {...propsExtra} />
        <p id={`error-${nombre}`} className="error">{errores[nombre]}</p>
      </div>
    );
  }

  function lista(nombre, etiqueta, opciones) {
    return (
      <div className="campo">
        <label htmlFor={nombre}>{etiqueta}</label>
        <select {...propsDeCampo(nombre)}>
          <option value="">Selecciona…</option>
          {opciones.map(([valor, texto]) => <option key={valor} value={valor}>{texto}</option>)}
        </select>
        <p id={`error-${nombre}`} className="error">{errores[nombre]}</p>
      </div>
    );
  }

  /** Lo que se muestra de un paso ya completado cuando está cerrado */
  function resumenPaso(indice) {
    if (indice === 0) {
      return (
        <>
          <p>{datos.nombre} {datos.apellido}</p>
          <p>{datos.email} · {datos.telefono}</p>
          <p>{TIPOS_DOCUMENTO[datos.tipoDocumento]} {limpiarDocumento(datos.documento)}</p>
        </>
      );
    }
    if (indice === 1) {
      return (
        <>
          <p>{datos.direccion}, {datos.barrio}</p>
          <p>{datos.ciudad}, {datos.departamento}</p>
          <p>Envío a domicilio: {envio === 0 ? 'gratis' : formatearCOP(envio)}</p>
        </>
      );
    }
    return <p>{METODOS_PAGO[datos.metodoPago]?.nombre}</p>;
  }

  function contenidoPaso(indice) {
    if (indice === 0) {
      return (
        <div className="checkout__grilla">
          <div className="checkout__ancho">{campo('email', 'Correo electrónico', { type: 'email', autoComplete: 'email' })}</div>
          {campo('nombre', 'Nombre', { autoComplete: 'given-name' })}
          {campo('apellido', 'Apellidos', { autoComplete: 'family-name' })}
          {campo('telefono', 'Celular', { type: 'tel', autoComplete: 'tel-national', inputMode: 'numeric', placeholder: '3001234567' })}
          {lista('tipoDocumento', 'Tipo de documento', Object.entries(TIPOS_DOCUMENTO))}
          {campo('documento', 'Número de documento', { inputMode: datos.tipoDocumento === 'CC' || datos.tipoDocumento === 'NIT' ? 'numeric' : 'text' })}
        </div>
      );
    }
    if (indice === 1) {
      return (
        <>
          <p className="checkout__nota">
            Envío a domicilio en 2 a 5 días hábiles · {envio === 0 ? 'Gratis' : formatearCOP(envio)}
          </p>
          <div className="checkout__grilla">
            {lista('departamento', 'Departamento', DEPARTAMENTOS.map((d) => [d, d]))}
            {campo('ciudad', 'Ciudad o municipio', { autoComplete: 'address-level2' })}
            {campo('barrio', 'Barrio')}
            {campo('direccion', 'Dirección', { autoComplete: 'street-address', placeholder: 'Calle 10 # 40-20' })}
            <div className="checkout__ancho">
              {campo('infoAdicional', 'Información adicional (opcional)', { placeholder: 'Apartamento, torre, punto de referencia' })}
            </div>
          </div>
        </>
      );
    }
    return (
      <fieldset className="grupo" aria-describedby="error-metodoPago">
        <legend className="visually-hidden">Método de pago</legend>
        <div className="metodos">
          {Object.entries(METODOS_PAGO).map(([valor, metodo]) => (
            <label key={valor} className="metodo">
              <input
                type="radio"
                name="metodoPago"
                value={valor}
                checked={datos.metodoPago === valor}
                onChange={alCambiar}
              />
              <span>
                <strong>{metodo.nombre}</strong>
                <small>{metodo.detalle}</small>
              </span>
            </label>
          ))}
        </div>
        <p id="error-metodoPago" className="error">{errores.metodoPago}</p>
        <p className="checkout__nota">
          Tienda de demostración: no hay pasarela de pagos conectada, así que no se pedirán datos
          de tarjeta ni se hará ningún cobro.
        </p>
      </fieldset>
    );
  }

  return (
    <main id="contenido" className="contenedor">
      <header className="catalogo__cabecera">
        <p className="antetitulo">Compra segura</p>
        <h1 className="catalogo__titulo">Checkout</h1>
      </header>

      <div className="checkout">
        <form ref={formulario} className="checkout__pasos" noValidate onSubmit={alEnviar}>
          {PASOS.map((p, indice) => {
            const abierto = indice === paso;
            const hecho = indice < completados && !abierto;
            return (
              <section
                key={p.id}
                className={`paso${abierto ? ' paso--abierto' : ''}${hecho ? ' paso--hecho' : ''}`}
                aria-labelledby={`paso-${p.id}`}
              >
                <header className="paso__cabecera">
                  <h2 id={`paso-${p.id}`} className="paso__titulo" tabIndex="-1" ref={(el) => (titulos.current[indice] = el)}>
                    {hecho && <span className="paso__check" aria-hidden="true">✓</span>}
                    {p.titulo}
                  </h2>
                  <span className="paso__numero">{indice + 1} de {PASOS.length}</span>
                  {hecho && (
                    <button type="button" className="enlace-boton" onClick={() => abrirPaso(indice)}>
                      Editar<span className="visually-hidden"> {p.titulo.toLowerCase()}</span>
                    </button>
                  )}
                </header>

                {abierto && (
                  <div className="paso__cuerpo">
                    {contenidoPaso(indice)}
                    {indice === paso && errorServidor && <p className="error error--bloque" role="alert">{errorServidor}</p>}
                    <button className="boton" type="submit" disabled={enviando} aria-busy={enviando}>
                      {enviando ? 'Enviando pedido…' : p.boton}
                    </button>
                  </div>
                )}
                {hecho && <div className="paso__resumen">{resumenPaso(indice)}</div>}
              </section>
            );
          })}
        </form>

        <aside className="resumen checkout__resumen" aria-labelledby="resumen-compra">
          <header className="checkout__resumen-cabecera">
            <h2 id="resumen-compra" className="resumen__titulo">Resumen de compra</h2>
            <span className="disponibilidad">
              {contarArticulos(articulos)} {contarArticulos(articulos) === 1 ? 'producto' : 'productos'}
            </span>
          </header>
          <ul className="mini-lineas">
            {articulos.map((a) => (
              <li key={a.id} className="mini-linea">
                <img src={a.imagen} onError={usarImagenGenerica(a.color)} width="56" height="70" alt="" />
                <div>
                  <p className="mini-linea__nombre">{a.nombre}</p>
                  <p>{nombreColor(a.color)} · Talla {a.talla} · {a.cantidad} {a.cantidad === 1 ? 'unidad' : 'unidades'}</p>
                </div>
                <p className="mini-linea__precio">{formatearCOP(a.precio * a.cantidad)}</p>
              </li>
            ))}
          </ul>
          <dl>
            <dt>Subtotal</dt><dd>{formatearCOP(subtotal)}</dd>
            <dt>Envío</dt><dd>{envio === 0 ? 'Gratis' : formatearCOP(envio)}</dd>
            <dt className="resumen__total">Total</dt>
            <dd className="resumen__total">{formatearCOP(subtotal + envio)}</dd>
          </dl>
          <Link className="boton boton--contorno" to="/carrito">Volver a la bolsa</Link>
        </aside>
      </div>
    </main>
  );
}
