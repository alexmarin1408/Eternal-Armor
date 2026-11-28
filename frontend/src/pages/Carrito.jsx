import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import LineaCarrito from '../components/LineaCarrito.jsx';
import FormularioPedido from '../components/FormularioPedido.jsx';
import Estado from '../components/Estado.jsx';
import { useTitulo } from '../hooks/useTitulo.js';
import { formatearCOP } from '../lib/utilidades.js';
import { crearPedido } from '../lib/api.js';
import {
  contarArticulos,
  calcularSubtotal,
  calcularEnvio,
  ENVIO_GRATIS_DESDE,
} from '../lib/carrito.js';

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

  /**
   * Envía el pedido a la API (POST /pedidos). Si falla, el error sube al formulario para mostrarlo.
   * Si falta stock, el carrito se ajusta a las unidades que el servidor dice que quedan.
   */
  async function confirmar(datos) {
    try {
      const respuesta = await crearPedido(datos, articulos);
      setPedido({ ...respuesta, nombre: datos.nombre.trim(), email: datos.email.trim() });
      onVaciar();
    } catch (error) {
      if (error.codigo === 'STOCK_INSUFICIENTE' && Array.isArray(error.detalles)) {
        for (const faltante of error.detalles) onCambiarCantidad(faltante.varianteId, faltante.disponible);
        error.message = 'Algunas camisetas ya no tienen las unidades que pediste. Ajustamos tu carrito; revisa y confirma de nuevo.';
      }
      if (error.codigo === 'VARIANTE_NO_DISPONIBLE' && error.detalles?.varianteId) {
        onEliminar(String(error.detalles.varianteId));
        error.message = 'Una camiseta de tu carrito ya no está disponible y la quitamos. Revisa y confirma de nuevo.';
      }
      throw error;
    }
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
          <ul className="confirmacion__items">
            {pedido.items.map((item) => (
              <li key={`${item.nombre}-${item.color}-${item.talla}`}>
                {item.cantidad} × {item.nombre} ({item.color}, {item.talla}) — {formatearCOP(item.precioUnitario * item.cantidad)}
              </li>
            ))}
          </ul>
          <p className="disponibilidad">Total calculado por el servidor con los precios vigentes. Pedido de demostración, sin cobro.</p>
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
