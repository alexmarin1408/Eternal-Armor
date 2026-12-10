import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import LineaCarrito from '../components/LineaCarrito.jsx';
import Estado from '../components/Estado.jsx';
import { useTitulo } from '../hooks/useTitulo.js';
import { formatearCOP } from '../lib/utilidades.js';
import {
  contarArticulos,
  calcularSubtotal,
  calcularEnvio,
  ENVIO_GRATIS_DESDE,
} from '../lib/carrito.js';

/** Bolsa de compras: revisar cantidades antes de pasar al checkout */
export default function Carrito({ articulos, onCambiarCantidad, onEliminar }) {
  useTitulo('Bolsa de compras');
  const [anuncio, setAnuncio] = useState('');
  const titulo = useRef(null);

  const subtotal = calcularSubtotal(articulos);
  const envio = calcularEnvio(subtotal);
  const faltante = ENVIO_GRATIS_DESDE - subtotal;

  function eliminar(articulo) {
    onEliminar(articulo.id);
    setAnuncio(`${articulo.nombre} talla ${articulo.talla} eliminada de la bolsa.`);
    titulo.current.focus(); // el botón desaparece: el foco pasa al título
  }

  return (
    <main id="contenido" className="contenedor">
      <header className="catalogo__cabecera">
        <h1 ref={titulo} className="catalogo__titulo" tabIndex="-1">Bolsa de compras</h1>
      </header>
      <p className="visually-hidden" role="status">{anuncio}</p>

      {articulos.length === 0 ? (
        <Estado titulo="Tu bolsa está vacía">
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
            <Link className="boton" to="/checkout">Ir a pagar</Link>
            <Link className="boton boton--contorno" to="/camisetas">Seguir comprando</Link>
          </aside>
        </div>
      )}
    </main>
  );
}
