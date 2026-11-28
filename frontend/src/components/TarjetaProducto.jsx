import { Link } from 'react-router-dom';
import {
  formatearCOP,
  rutaImagen,
  coloresDe,
  tallasDisponibles,
  disponibilidad,
  nombreColor,
  usarImagenGenerica,
} from '../lib/utilidades.js';

/**
 * Tarjeta del catálogo. Props:
 * - producto: objeto del catálogo
 * - colorPreferido: color a mostrar si el producto lo tiene (por ejemplo, el filtrado)
 */
export default function TarjetaProducto({ producto, colorPreferido }) {
  const colores = coloresDe(producto);
  const color = colores.includes(colorPreferido) ? colorPreferido : colores[0];
  const estado = disponibilidad(producto);
  const tallas = tallasDisponibles(producto);

  // Renderizado condicional de la etiqueta: agotado > nuevo > oversize
  let etiqueta = null;
  if (estado.agotado) etiqueta = <span className="etiqueta etiqueta--agotado">Agotado</span>;
  else if (producto.nuevo) etiqueta = <span className="etiqueta">Nuevo</span>;
  else if (producto.corte === 'oversize') etiqueta = <span className="etiqueta">Oversize</span>;

  return (
    <li className={estado.agotado ? 'tarjeta tarjeta--agotada' : 'tarjeta'}>
      <Link className="tarjeta__enlace" to={`/camisetas/${producto.slug}?color=${color}`}>
        <div className="tarjeta__media">
          <img
            src={rutaImagen(producto.slug, color)}
            width="800"
            height="1000"
            loading="lazy"
            onError={usarImagenGenerica(color)}
            alt={`Camiseta ${producto.nombre} en color ${nombreColor(color).toLowerCase()}, vista frontal`}
          />
          {etiqueta}
        </div>
        <div className="tarjeta__info">
          <h3 className="tarjeta__nombre">{producto.nombre}</h3>
          <p className="tarjeta__precio">
            <data value={producto.precio}>{formatearCOP(producto.precio)}</data>
          </p>
          <p className={estado.agotado ? 'disponibilidad disponibilidad--agotado' : 'disponibilidad'}>
            {estado.texto}
            {tallas.length > 0 && ` · ${tallas.join(' ')}`}
          </p>
          <p className="tarjeta__colores">
            {colores.length} {colores.length === 1 ? 'color' : 'colores'}
          </p>
        </div>
      </Link>
    </li>
  );
}
