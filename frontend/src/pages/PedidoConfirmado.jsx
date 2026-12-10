import { Link, useLocation } from 'react-router-dom';
import Estado from '../components/Estado.jsx';
import { useTitulo } from '../hooks/useTitulo.js';
import { formatearCOP, nombreColor } from '../lib/utilidades.js';
import { METODOS_PAGO } from '../lib/datos.js';

/** Texto según el método elegido. No hay pasarela de pagos: ningún método cobra de verdad. */
function textoPago(metodo, total) {
  if (metodo === 'contraentrega') return `Pagarás ${formatearCOP(total)} en efectivo cuando recibas el pedido.`;
  return 'En una tienda real, aquí pasarías a la pasarela de pagos. En esta demostración no se realizó ningún cobro.';
}

/** Página final del checkout. Recibe el pedido por el estado de la navegación (no por la URL). */
export default function PedidoConfirmado() {
  useTitulo('Pedido confirmado');
  const { state } = useLocation();

  if (!state?.pedido) {
    return (
      <main id="contenido" className="contenedor seccion">
        <Estado titulo="No hay un pedido para mostrar">
          <p>Si acabas de comprar, revisa tu correo. También puedes volver a la tienda.</p>
          <Link className="boton" to="/camisetas">Ver camisetas</Link>
        </Estado>
      </main>
    );
  }

  const { pedido, cliente } = state;

  return (
    <main id="contenido" className="contenedor seccion">
      <section className="estado confirmacion">
        <p className="antetitulo">Gracias por tu compra</p>
        <h1 className="confirmacion__titulo">¡Pedido confirmado!</h1>
        <p>Número de pedido: <strong>{pedido.numero}</strong></p>
        <p>{cliente.nombre}, te enviaremos la confirmación a {cliente.email}.</p>

        <div className="confirmacion__bloques">
          <div>
            <h2 className="resumen__titulo">Entrega</h2>
            <p>{cliente.direccion}, {cliente.barrio}</p>
            <p>{cliente.ciudad}, {cliente.departamento}</p>
            {cliente.infoAdicional && <p>{cliente.infoAdicional}</p>}
          </div>
          <div>
            <h2 className="resumen__titulo">Pago</h2>
            <p>{METODOS_PAGO[pedido.metodoPago ?? cliente.metodoPago]?.nombre}</p>
            <p className="disponibilidad">{textoPago(pedido.metodoPago ?? cliente.metodoPago, pedido.total)}</p>
          </div>
        </div>

        <ul className="confirmacion__items">
          {pedido.items.map((item) => (
            <li key={`${item.nombre}-${item.color}-${item.talla}`}>
              {item.cantidad} × {item.nombre} ({nombreColor(item.color)}, {item.talla}) — {formatearCOP(item.precioUnitario * item.cantidad)}
            </li>
          ))}
        </ul>
        <dl className="confirmacion__totales">
          <dt>Subtotal</dt><dd>{formatearCOP(pedido.subtotal)}</dd>
          <dt>Envío</dt><dd>{pedido.envio === 0 ? 'Gratis' : formatearCOP(pedido.envio)}</dd>
          <dt>Total</dt><dd><strong>{formatearCOP(pedido.total)}</strong></dd>
        </dl>
        <Link className="boton" to="/camisetas">Seguir comprando</Link>
      </section>
    </main>
  );
}
