import { Link, NavLink } from 'react-router-dom';

/** Encabezado fijo. Recibe por props la cantidad del carrito para el contador. */
export default function Encabezado({ cantidadCarrito }) {
  return (
    <header className="encabezado">
      <div className="contenedor encabezado__barra">
        <Link className="marca" to="/" aria-label="Eternal Armor, ir al inicio">
          <img className="marca__logo" src="/img/logo-ea.png" alt="" width="284" height="300" />
          <span className="marca__nombre">Eternal Armor</span>
        </Link>
        <nav aria-label="Principal">
          <ul className="nav__lista">
            <li>
              {/* NavLink agrega aria-current="page" al enlace activo */}
              <NavLink className="nav__enlace" to="/" end>Inicio</NavLink>
            </li>
            <li>
              <NavLink className="nav__enlace" to="/camisetas">Camisetas</NavLink>
            </li>
            <li>
              <NavLink className="nav__enlace" to="/carrito">
                Carrito <span className="carrito-contador">{cantidadCarrito}</span>
                <span className="visually-hidden"> artículos</span>
              </NavLink>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
