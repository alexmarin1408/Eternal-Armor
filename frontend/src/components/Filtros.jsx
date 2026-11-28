import SelectorOpciones from './SelectorOpciones.jsx';
import { TALLAS, COLORES } from '../lib/datos.js';

const opcionesTalla = TALLAS.map((talla) => ({ valor: talla, etiqueta: talla }));
const opcionesColor = Object.entries(COLORES).map(([valor, etiqueta]) => ({ valor, etiqueta, muestra: valor }));

/** Alterna un valor dentro de un arreglo (marcar / desmarcar checkbox) */
function alternar(lista, valor) {
  return lista.includes(valor) ? lista.filter((v) => v !== valor) : [...lista, valor];
}

/**
 * Barra de filtros (formulario controlado). No guarda estado propio:
 * recibe los valores por props y avisa cada cambio al padre.
 * Props: valores, onCambiar, onLimpiar, orden, onCambiarOrden
 */
export default function Filtros({ valores, onCambiar, onLimpiar, orden, onCambiarOrden }) {
  const hayFiltros = valores.texto || valores.tallas.length > 0 || valores.colores.length > 0;

  return (
    <form
      className="filtros"
      role="search"
      aria-label="Filtrar camisetas"
      onSubmit={(evento) => evento.preventDefault()}
    >
      <div className="filtros__fila">
        <SelectorOpciones
          leyenda="Color"
          nombre="color"
          tipo="checkbox"
          variante="linea"
          opciones={opcionesColor}
          seleccion={valores.colores}
          todas={{ etiqueta: 'Todos', onClick: () => onCambiar({ ...valores, colores: [] }) }}
          onCambiar={(color) => onCambiar({ ...valores, colores: alternar(valores.colores, color) })}
        />

        <div className="campo campo--buscar">
          <label htmlFor="buscar" className="visually-hidden">Buscar por nombre</label>
          <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            id="buscar"
            type="search"
            placeholder="Buscar camiseta…"
            autoComplete="off"
            value={valores.texto}
            onChange={(evento) => onCambiar({ ...valores, texto: evento.target.value })}
          />
        </div>
      </div>

      <div className="filtros__fila filtros__fila--secundaria">
        <SelectorOpciones
          leyenda="Talla:"
          nombre="talla"
          tipo="checkbox"
          variante="linea"
          opciones={opcionesTalla}
          seleccion={valores.tallas}
          todas={{ etiqueta: 'Todas', onClick: () => onCambiar({ ...valores, tallas: [] }) }}
          onCambiar={(talla) => onCambiar({ ...valores, tallas: alternar(valores.tallas, talla) })}
        />

        <div className="filtros__derecha">
          {hayFiltros && (
            <button className="enlace-boton" type="button" onClick={onLimpiar}>
              Limpiar filtros
            </button>
          )}
          <div className="campo campo--linea">
            <label htmlFor="orden">Ordenar:</label>
            <select id="orden" value={orden} onChange={(evento) => onCambiarOrden(evento.target.value)}>
              <option value="relevancia">Destacados</option>
              <option value="precio-asc">Precio: menor a mayor</option>
              <option value="precio-desc">Precio: mayor a menor</option>
            </select>
          </div>
        </div>
      </div>
    </form>
  );
}
