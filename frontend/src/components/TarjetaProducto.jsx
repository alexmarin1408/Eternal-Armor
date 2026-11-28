import { Link } from 'react-router-dom';
import { TALLAS } from '../lib/datos.js';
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

  // Renderizado condicional de la etiqueta de estado: agotado > nuevo > últimas unidades
  let etiqueta = null;
  if (estado.agotado) etiqueta = <span className="etiqueta etiqueta--agotado">Agotado</span>;
  else if (producto.nuevo) etiqueta = <span className="etiqueta etiqueta--dorada">Nuevo</span>;
  else if (estado.texto === 'Últimas unidades') etiqueta = <span className="etiqueta etiqueta--dorada">Últimas</span>;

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
          <span className="etiqueta etiqueta--corte">{producto.corte === 'oversize' ? 'Oversize' : 'Regular'}</span>
        </div>

        <div className="tarjeta__cuerpo">
          <h3 className="tarjeta__nombre">{producto.nombre}</h3>
          {producto.descripcion && <p className="tarjeta__descripcion">{producto.descripcion}</p>}

          <p className="tarjeta__tallas">
            <span className="tarjeta__rotulo">Tallas:</span>
            {TALLAS.map((talla) => (
              <span key={talla} className={tallas.includes(talla) ? 'mini-talla' : 'mini-talla mini-talla--agotada'}>
                {talla}
              </span>
            ))}
            <span className="visually-hidden">
              {tallas.length > 0 ? `Disponibles: ${tallas.join(', ')}` : 'Sin tallas disponibles'}
            </span>
          </p>

          <div className="tarjeta__pie">
            <p className="tarjeta__precio">
              <span className="tarjeta__rotulo">Precio COP</span>
              <data value={producto.precio}>{formatearCOP(producto.precio)}</data>
            </p>
            <span className={estado.agotado ? 'tarjeta__accion tarjeta__accion--apagada' : 'tarjeta__accion'} aria-hidden="true">
              {estado.agotado ? 'Agotado' : 'Elegir talla →'}
            </span>
          </div>
          <p className="tarjeta__colores">
            {estado.agotado ? 'Agotado' : estado.texto} · {colores.length} {colores.length === 1 ? 'color' : 'colores'}
          </p>
        </div>
      </Link>
    </li>
  );
}
