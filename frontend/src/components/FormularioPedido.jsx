import { useRef, useState } from 'react';
import { validarPedido } from '../lib/validacion.js';

const CIUDADES = ['Medellín', 'Bogotá', 'Cali', 'Barranquilla', 'Bucaramanga', 'Otra'];

const VACIO = { nombre: '', email: '', telefono: '', ciudad: '', direccion: '' };

// Configuración de los campos de texto: se recorren con map() para no repetir JSX
const CAMPOS = [
  { nombre: 'nombre', etiqueta: 'Nombre completo', autoComplete: 'name' },
  { nombre: 'email', etiqueta: 'Correo electrónico', tipo: 'email', autoComplete: 'email' },
  { nombre: 'telefono', etiqueta: 'Celular', tipo: 'tel', autoComplete: 'tel-national', placeholder: '3001234567', inputMode: 'numeric' },
];

/**
 * Formulario controlado: cada campo toma su valor del estado `datos`
 * y cada tecla actualiza ese estado con onChange.
 */
export default function FormularioPedido({ onConfirmar }) {
  const [datos, setDatos] = useState(VACIO);
  const [errores, setErrores] = useState({});
  const [enviando, setEnviando] = useState(false);
  const [errorServidor, setErrorServidor] = useState('');
  const formulario = useRef(null);

  function alCambiar(evento) {
    const { name, value } = evento.target;
    setDatos((anterior) => ({ ...anterior, [name]: value }));
    // Si el campo tenía error, se revisa de nuevo mientras se corrige
    if (errores[name]) {
      const nuevos = validarPedido({ ...datos, [name]: value });
      setErrores((anterior) => ({ ...anterior, [name]: nuevos[name] }));
    }
  }

  function enfocar(campo) {
    formulario.current?.elements[campo]?.focus();
  }

  async function alEnviar(evento) {
    evento.preventDefault();
    if (enviando) return; // evita pedidos duplicados por doble clic
    setErrorServidor('');

    const encontrados = validarPedido(datos);
    setErrores(encontrados);
    const primero = Object.keys(encontrados)[0];
    if (primero) return enfocar(primero);

    setEnviando(true);
    try {
      await onConfirmar(datos); // el padre llama a la API
    } catch (error) {
      // El servidor valida de nuevo: si devuelve errores por campo (422) se muestran igual
      if (error.codigo === 'VALIDACION' && error.detalles) {
        setErrores(error.detalles);
        enfocar(Object.keys(error.detalles)[0]);
      }
      setErrorServidor(error.message);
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

  return (
    <form ref={formulario} className="pedido" noValidate aria-labelledby="pedido-titulo" onSubmit={alEnviar}>
      <h3 id="pedido-titulo" className="resumen__titulo">Datos de entrega</h3>

      {CAMPOS.map((campo) => (
        <div className="campo" key={campo.nombre}>
          <label htmlFor={campo.nombre}>{campo.etiqueta}</label>
          <input
            {...propsDeCampo(campo.nombre)}
            type={campo.tipo ?? 'text'}
            autoComplete={campo.autoComplete}
            placeholder={campo.placeholder}
            inputMode={campo.inputMode}
          />
          <p id={`error-${campo.nombre}`} className="error">{errores[campo.nombre]}</p>
        </div>
      ))}

      <div className="campo">
        <label htmlFor="ciudad">Ciudad</label>
        <select {...propsDeCampo('ciudad')}>
          <option value="">Selecciona…</option>
          {CIUDADES.map((ciudad) => (
            <option key={ciudad} value={ciudad}>{ciudad}</option>
          ))}
        </select>
        <p id="error-ciudad" className="error">{errores.ciudad}</p>
      </div>

      <div className="campo">
        <label htmlFor="direccion">Dirección</label>
        <input {...propsDeCampo('direccion')} autoComplete="street-address" placeholder="Calle 10 # 40-20, apto 301" />
        <p id="error-direccion" className="error">{errores.direccion}</p>
      </div>

      {errorServidor && <p className="error error--bloque" role="alert">{errorServidor}</p>}
      <button className="boton" type="submit" disabled={enviando} aria-busy={enviando}>
        {enviando ? 'Enviando pedido…' : 'Confirmar pedido'}
      </button>
      <p className="disponibilidad">Pedido de demostración: no se realizan cobros reales.</p>
    </form>
  );
}
