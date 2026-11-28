import { Link } from 'react-router-dom';
import ControlCantidad from './ControlCantidad.jsx';
import { formatearCOP, nombreColor, usarImagenGenerica } from '../lib/utilidades.js';

/** Una fila del carrito. Los cambios se informan al padre por props (onCambiarCantidad, onEliminar). */
export default function LineaCarrito({ articulo, onCambiarCantidad, onEliminar }) {
  const color = nombreColor(articulo.color);
  const enMaximo = articulo.cantidad >= articulo.stock;

  return (
    <li className="linea">
      <Link className="linea__media" to={`/camisetas/${articulo.slug}?color=${articulo.color}`}>
        <img
          src={articulo.imagen}
          onError={usarImagenGenerica(articulo.color)}
          width="800"
          height="1000"
          alt={`Camiseta ${articulo.nombre} color ${color.toLowerCase()}`}
        />
      </Link>
      <div className="linea__info">
        <h3 className="linea__nombre">{articulo.nombre}</h3>
        <p>{color} · Talla {articulo.talla}</p>
        <p>{formatearCOP(articulo.precio)} c/u</p>
        <ControlCantidad
          id={`cantidad-${articulo.id}`}
          etiqueta={`${articulo.nombre} talla ${articulo.talla}`}
          valor={articulo.cantidad}
          maximo={articulo.stock}
          onCambiar={(cantidad) => onCambiarCantidad(articulo.id, cantidad)}
        />
        {enMaximo && <p className="disponibilidad">Máximo disponible: {articulo.stock}</p>}
      </div>
      <div className="linea__acciones">
        <p className="linea__total">{formatearCOP(articulo.precio * articulo.cantidad)}</p>
        <button type="button" className="enlace-boton" onClick={() => onEliminar(articulo)}>
          Eliminar<span className="visually-hidden"> {articulo.nombre} talla {articulo.talla}</span>
        </button>
      </div>
    </li>
  );
}
