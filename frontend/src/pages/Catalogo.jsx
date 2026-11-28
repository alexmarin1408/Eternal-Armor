import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Filtros from '../components/Filtros.jsx';
import TarjetaProducto from '../components/TarjetaProducto.jsx';
import Estado from '../components/Estado.jsx';
import { useProductos } from '../hooks/useProductos.js';
import { useTitulo } from '../hooks/useTitulo.js';
import { filtrarProductos, ordenarProductos } from '../lib/utilidades.js';

const FILTROS_INICIALES = { texto: '', tallas: [], colores: [] };

export default function Catalogo() {
  useTitulo('Camisetas');
  const { productos, cargando, error, recargar } = useProductos();
  const [filtros, setFiltros] = useState(FILTROS_INICIALES);
  const [orden, setOrden] = useState('relevancia');
  const [, setParametros] = useSearchParams();

  // Valor derivado: se calcula en cada render a partir del estado, no se guarda aparte
  const visibles = ordenarProductos(filtrarProductos(productos, filtros), orden);

  function reintentar() {
    setParametros({}); // quita ?simularError de la URL
    recargar();
  }

  function contenido() {
    if (cargando) return <Estado tipo="carga" titulo="Cargando camisetas…" />;
    if (error) {
      return (
        <Estado tipo="error" titulo={error}>
          <p>Revisa tu conexión e inténtalo de nuevo.</p>
          <button className="boton" type="button" onClick={reintentar}>Reintentar</button>
        </Estado>
      );
    }
    if (visibles.length === 0) {
      return (
        <Estado titulo="Sin resultados">
          <p>Ninguna camiseta coincide con tu búsqueda. Prueba con otros filtros.</p>
          <button className="boton" type="button" onClick={() => setFiltros(FILTROS_INICIALES)}>
            Limpiar filtros
          </button>
        </Estado>
      );
    }
    return (
      <ul className="grilla">
        {visibles.map((producto) => (
          // key estable: el slug no cambia aunque cambie el orden de la lista
          <TarjetaProducto key={producto.slug} producto={producto} colorPreferido={filtros.colores[0]} />
        ))}
      </ul>
    );
  }

  return (
    <main id="contenido" className="contenedor">
      <header className="catalogo__cabecera">
        <nav className="migas" aria-label="Ruta de navegación">
          <ol>
            <li><Link to="/">Inicio</Link></li>
            <li aria-current="page">Camisetas</li>
          </ol>
        </nav>
        <h1 className="catalogo__titulo">Camisetas</h1>
      </header>

      <div className="catalogo">
        <Filtros valores={filtros} onCambiar={setFiltros} onLimpiar={() => setFiltros(FILTROS_INICIALES)} />

        <section aria-labelledby="resultados-titulo">
          <h2 className="visually-hidden" id="resultados-titulo">Resultados</h2>
          <div className="barra-resultados">
            <p aria-live="polite">
              <strong>{cargando ? '…' : visibles.length}</strong> camisetas
            </p>
            <div className="campo">
              <label htmlFor="orden">Ordenar</label>
              <select id="orden" value={orden} onChange={(evento) => setOrden(evento.target.value)}>
                <option value="relevancia">Destacados</option>
                <option value="precio-asc">Precio: menor a mayor</option>
                <option value="precio-desc">Precio: mayor a menor</option>
              </select>
            </div>
          </div>
          {contenido()}
        </section>
      </div>
    </main>
  );
}
