import { Link } from 'react-router-dom';
import TarjetaProducto from '../components/TarjetaProducto.jsx';
import { useProductos } from '../hooks/useProductos.js';
import { useTitulo } from '../hooks/useTitulo.js';
import { ordenarProductos, stockTotal } from '../lib/utilidades.js';

// Cifras de la marca que se muestran bajo el titular
const DATOS_MARCA = [
  { cifra: '220 g', texto: 'Algodón peinado' },
  { cifra: 'S — XL', texto: 'Regular y oversize' },
  { cifra: 'Envíos', texto: 'A toda Colombia' },
];

export default function Inicio() {
  useTitulo(null);
  const { productos, cargando, error } = useProductos();
  // Destacados: los 4 primeros con stock según el orden "Destacados"
  const destacados = ordenarProductos(productos, 'relevancia')
    .filter((p) => stockTotal(p) > 0)
    .slice(0, 4);

  return (
    <main id="contenido">
      <section className="hero" aria-labelledby="hero-titulo">
        <div className="contenedor hero__contenido">
          <p className="insignia-borde">
            <span className="insignia-borde__punto" aria-hidden="true" />
            Colección 2026 // Medellín
          </p>
          <h1 className="hero__titulo" id="hero-titulo">
            Eternal <span className="hero__barra" aria-hidden="true">//</span> Armor
          </h1>
          <p className="hero__bajada">
            Camisetas de algodón pesado en blanco, negro y gris. Cortes regulares y oversize pensados
            para tu calle, todos los días.
          </p>
          <div className="hero__acciones">
            <Link className="boton" to="/camisetas">
              Explorar catálogo <span aria-hidden="true">↓</span>
            </Link>
            <a className="boton boton--contorno" href="#destacadas-titulo">Lo más nuevo</a>
          </div>
          <ul className="hero__datos">
            {DATOS_MARCA.map((dato) => (
              <li key={dato.texto}>
                <strong>{dato.cifra}</strong>
                <span>{dato.texto}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="seccion contenedor" aria-labelledby="destacadas-titulo">
        <div className="seccion__cabecera">
          <div>
            <p className="antetitulo">Recién llegadas</p>
            <h2 className="seccion__titulo" id="destacadas-titulo">Lo más nuevo</h2>
          </div>
          <Link className="boton boton--contorno" to="/camisetas">Ver todo</Link>
        </div>
        {cargando && <p role="status">Cargando destacados…</p>}
        {error && <p role="alert">No pudimos cargar los destacados: {error}</p>}
        {!cargando && !error && (
          <ul className="grilla">
            {destacados.map((producto) => (
              <TarjetaProducto key={producto.slug} producto={producto} />
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
