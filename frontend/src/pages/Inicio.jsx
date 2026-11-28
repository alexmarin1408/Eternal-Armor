import { Link } from 'react-router-dom';
import TarjetaProducto from '../components/TarjetaProducto.jsx';
import { useProductos } from '../hooks/useProductos.js';
import { useTitulo } from '../hooks/useTitulo.js';
import { ordenarProductos, stockTotal } from '../lib/utilidades.js';

const VALORES = [
  { titulo: 'Algodón 220 g', texto: 'Tela gruesa que conserva la forma lavada tras lavada.' },
  { titulo: 'Hecho en Colombia', texto: 'Confección local en talleres del Valle de Aburrá.' },
  { titulo: 'Tallas S a XL', texto: 'Cortes regular y oversize para elegir tu caída.' },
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
        <div className="hero__media">
          <img
            src="/img/productos/medianoche-oversize-negro-frente.svg"
            alt="Camiseta negra oversize Medianoche con la frase Eternal Armor estampada en blanco"
            width="800"
            height="1000"
          />
        </div>
        <div className="hero__texto">
          <p className="hero__antetitulo">Colección 2026 · Medellín</p>
          <h1 className="hero__titulo" id="hero-titulo">Tu calle,<br />tu armadura.</h1>
          <p className="hero__bajada">
            Camisetas de algodón pesado en blanco, negro y gris. Cortes regulares y oversize pensados
            para el día a día en la ciudad.
          </p>
          <p><Link className="boton boton--claro" to="/camisetas">Ver camisetas</Link></p>
        </div>
      </section>

      <section className="seccion contenedor" aria-labelledby="destacadas-titulo">
        <div className="seccion__cabecera">
          <h2 className="seccion__titulo" id="destacadas-titulo">Lo más nuevo</h2>
          <Link className="nav__enlace" to="/camisetas">Ver todo</Link>
        </div>
        {cargando && <p role="status">Cargando destacados…</p>}
        {error && <p role="alert">{error} <Link to="/camisetas">Ir al catálogo</Link></p>}
        {!cargando && !error && (
          <ul className="grilla">
            {destacados.map((producto) => (
              <TarjetaProducto key={producto.slug} producto={producto} />
            ))}
          </ul>
        )}
      </section>

      <section className="seccion" aria-labelledby="valores-titulo">
        <h2 className="visually-hidden" id="valores-titulo">Por qué Eternal Armor</h2>
        <ul className="valores">
          {VALORES.map((valor) => (
            <li key={valor.titulo}>
              <h3>{valor.titulo}</h3>
              <p>{valor.texto}</p>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
