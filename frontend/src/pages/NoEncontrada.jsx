import { Link } from 'react-router-dom';
import Estado from '../components/Estado.jsx';
import { useTitulo } from '../hooks/useTitulo.js';

export default function NoEncontrada() {
  useTitulo('Página no encontrada');
  return (
    <main id="contenido" className="contenedor seccion">
      <Estado tipo="error" titulo="Página no encontrada">
        <p>La dirección no existe o cambió.</p>
        <Link className="boton" to="/camisetas">Ver camisetas</Link>
      </Estado>
    </main>
  );
}
