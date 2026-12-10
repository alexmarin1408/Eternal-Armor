import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import LineaCarrito from './LineaCarrito.jsx';
import { formatearCOP } from '../lib/utilidades.js';
import { calcularSubtotal, contarArticulos, ENVIO_GRATIS_DESDE } from '../lib/carrito.js';

/**
 * Panel lateral "Bolsa de compras". Se abre al agregar una camiseta o con el ícono del encabezado.
 * Props: abierta, articulos, onCerrar, onCambiarCantidad(id, cantidad), onEliminar(id)
 */
export default function BolsaLateral({ abierta, articulos, onCerrar, onCambiarCantidad, onEliminar }) {
  const cerrar = useRef(null);
  const subtotal = calcularSubtotal(articulos);
  const faltante = ENVIO_GRATIS_DESDE - subtotal;

  // Al abrir: el foco pasa al botón de cerrar, Escape cierra y la página de fondo no se desplaza.
  // Al cerrar: el foco vuelve al elemento que abrió el panel.
  useEffect(() => {
    if (!abierta) return;
    const anterior = document.activeElement;
    cerrar.current?.focus();
    document.body.style.overflow = 'hidden';
    function alPresionar(evento) {
      if (evento.key === 'Escape') onCerrar();
    }
    document.addEventListener('keydown', alPresionar);
    return () => {
      document.removeEventListener('keydown', alPresionar);
      document.body.style.overflow = '';
      anterior?.focus?.();
    };
  }, [abierta, onCerrar]);

  if (!abierta) return null;

  return (
    <div className="bolsa">
      <div className="bolsa__fondo" onClick={onCerrar} aria-hidden="true" />
      <aside className="bolsa__panel" role="dialog" aria-modal="true" aria-labelledby="bolsa-titulo">
        <header className="bolsa__cabecera">
          <h2 id="bolsa-titulo" className="resumen__titulo">
            Bolsa de compras <span className="bolsa__conteo">({contarArticulos(articulos)})</span>
          </h2>
          <button ref={cerrar} type="button" className="bolsa__cerrar" onClick={onCerrar} aria-label="Cerrar la bolsa de compras">
            ×
          </button>
        </header>

        {articulos.length === 0 ? (
          <div className="bolsa__vacia">
            <p>Tu bolsa está vacía.</p>
            <Link className="boton boton--contorno" to="/camisetas" onClick={onCerrar}>Ver camisetas</Link>
          </div>
        ) : (
          <>
            <ul className="lineas bolsa__lineas">
              {articulos.map((articulo) => (
                <LineaCarrito
                  key={articulo.id}
                  articulo={articulo}
                  onCambiarCantidad={onCambiarCantidad}
                  onEliminar={(a) => onEliminar(a.id)}
                />
              ))}
            </ul>
            <footer className="bolsa__pie">
              <p className="disponibilidad">
                {faltante > 0 ? `Te faltan ${formatearCOP(faltante)} para el envío gratis.` : 'Tu pedido tiene envío gratis.'}
              </p>
              <p className="bolsa__total">
                <span>Subtotal</span> <strong>{formatearCOP(subtotal)}</strong>
              </p>
              <Link className="boton" to="/checkout" onClick={onCerrar}>Ir a pagar</Link>
              <Link className="boton boton--contorno" to="/carrito" onClick={onCerrar}>Ver bolsa</Link>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
