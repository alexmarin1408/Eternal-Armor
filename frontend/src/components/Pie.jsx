import { Link } from 'react-router-dom';

export default function Pie() {
  return (
    <footer className="pie">
      <div className="contenedor pie__contenido">
        <div>
          <p className="pie__marca">Eternal Armor</p>
          <p>Camisetas urbanas. Proyecto académico — ESUMER, Desarrollo Web Full Stack.</p>
        </div>
        <nav aria-label="Tienda">
          <ul>
            <li><Link to="/">Inicio</Link></li>
            <li><Link to="/camisetas">Camisetas</Link></li>
            <li><Link to="/carrito">Bolsa de compras</Link></li>
            <li><Link to="/admin">Administración</Link></li>
          </ul>
        </nav>
        <address>
          Medellín, Colombia<br />
          <a href="mailto:hola@eternalarmor.example">hola@eternalarmor.example</a>
        </address>
      </div>
      <div className="contenedor">
        <small>© 2026 Eternal Armor. Tienda de demostración: no se realizan cobros reales.</small>
      </div>
    </footer>
  );
}
