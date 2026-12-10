import { Link, NavLink } from 'react-router-dom';

/** Encabezado fijo. Recibe por props la cantidad del carrito para el contador. */
export default function Encabezado({ cantidadCarrito, onAbrirBolsa }) {
  return (
    <header className="encabezado">
      <div className="contenedor encabezado__barra">
        <Link className="marca" to="/" aria-label="Eternal Armor, ir al inicio">
          {/* El logo se muestra tal cual (negro sobre blanco) dentro de una placa clara */}
          <span className="marca__placa">
            <img className="marca__logo" src="/img/logo-ea.png" alt="" width="284" height="300" />
          </span>
          <span className="marca__nombre">
            Eternal <span className="marca__acento">Armor</span>
          </span>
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
              {/* El ícono abre la bolsa lateral; la página /carrito sigue disponible desde el panel */}
              <button type="button" className="nav__carrito" onClick={onAbrirBolsa} aria-haspopup="dialog">
                <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 7h12l-1 13H7L6 7Z" />
                  <path d="M9 7a3 3 0 0 1 6 0" />
                </svg>
                <span className="visually-hidden">Bolsa de compras, </span>
                <span className="carrito-contador">{cantidadCarrito}</span>
                <span className="visually-hidden"> artículos</span>
              </button>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
