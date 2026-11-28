import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import LineaCarrito from '../components/LineaCarrito.jsx';
import FormularioPedido from '../components/FormularioPedido.jsx';
import Estado from '../components/Estado.jsx';
import { useTitulo } from '../hooks/useTitulo.js';
import { formatearCOP } from '../lib/utilidades.js';
import {
  contarArticulos,
  calcularSubtotal,
  calcularEnvio,
  ENVIO_GRATIS_DESDE,
} from '../lib/carrito.js';

/** Número de pedido local de demostración. En la etapa 5 lo asignará la base de datos. */
function generarNumeroPedido() {
  const fecha = new Date().toISOString().slice(0, 10).replaceAll('-', '');
  return `EA-${fecha}-${Math.floor(Math.random() * 9000 + 1000)}`;
}

export default function Carrito({ articulos, onCambiarCantidad, onEliminar, onVaciar }) {
  useTitulo('Carrito');
  const [pedido, setPedido] = useState(null);
  const [anuncio, setAnuncio] = useState('');
  const titulo = useRef(null);

  const subtotal = calcularSubtotal(articulos);
  const envio = calcularEnvio(subtotal);
  const faltante = ENVIO_GRATIS_DESDE - subtotal;

  function eliminar(articulo) {
    onEliminar(articulo.id);
    setAnuncio(`${articulo.nombre} talla ${articulo.talla} eliminada del carrito.`);
    titulo.current.focus(); // el botón desaparece: el foco pasa al título
  }

  function confirmar(datos) {
    setPedido({
      numero: generarNumeroPedido(),
      nombre: datos.nombre.trim(),
      email: datos.email.trim(),
      total: subtotal + envio,
    });
    onVaciar();
  }

  return (
    <main id="contenido" className="contenedor">
      <header className="catalogo__cabecera">
        <h1 ref={titulo} className="catalogo__titulo" tabIndex="-1">Tu carrito</h1>
      </header>
      <p className="visually-hidden" role="status">{anuncio}</p>

      {pedido ? (
        <section className="estado confirmacion">
          <h2>¡Pedido confirmado!</h2>
          <p>Número de pedido: <strong>{pedido.numero}</strong></p>
          <p>
            {pedido.nombre}, recibimos tu pedido por {formatearCOP(pedido.total)}. Te escribiremos a {pedido.email}.
          </p>
          <p className="disponibilidad">Demostración local: en la etapa 5 el pedido se guardará en Supabase.</p>
          <Link className="boton" to="/camisetas">Seguir comprando</Link>
        </section>
      ) : articulos.length === 0 ? (
        <Estado titulo="Tu carrito está vacío">
          <p>Explora el catálogo y elige tu próxima armadura.</p>
          <Link className="boton" to="/camisetas">Ver camisetas</Link>
        </Estado>
      ) : (
        <div className="carrito">
          <section aria-labelledby="articulos-titulo">
            <h2 className="visually-hidden" id="articulos-titulo">Artículos</h2>
            <ul className="lineas">
              {articulos.map((articulo) => (
                <LineaCarrito
                  key={articulo.id}
                  articulo={articulo}
                  onCambiarCantidad={onCambiarCantidad}
                  onEliminar={eliminar}
                />
              ))}
            </ul>
          </section>

          <aside className="resumen" aria-labelledby="resumen-titulo">
            <h2 id="resumen-titulo" className="resumen__titulo">Resumen</h2>
            <dl>
              <dt>Artículos</dt><dd>{contarArticulos(articulos)}</dd>
              <dt>Subtotal</dt><dd>{formatearCOP(subtotal)}</dd>
              <dt>Envío</dt><dd>{envio === 0 ? 'Gratis' : formatearCOP(envio)}</dd>
              <dt className="resumen__total">Total</dt>
              <dd className="resumen__total">{formatearCOP(subtotal + envio)}</dd>
            </dl>
            <p className="disponibilidad">
              {faltante > 0 ? `Te faltan ${formatearCOP(faltante)} para el envío gratis.` : 'Tu pedido tiene envío gratis.'}
            </p>
            <FormularioPedido onConfirmar={confirmar} />
          </aside>
        </div>
      )}
    </main>
  );
}
