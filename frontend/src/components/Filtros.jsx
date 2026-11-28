import SelectorOpciones from './SelectorOpciones.jsx';
import { TALLAS, COLORES } from '../lib/datos.js';

const opcionesTalla = TALLAS.map((talla) => ({ valor: talla, etiqueta: talla }));
const opcionesColor = Object.entries(COLORES).map(([valor, etiqueta]) => ({ valor, etiqueta, muestra: valor }));

/** Alterna un valor dentro de un arreglo (marcar / desmarcar checkbox) */
function alternar(lista, valor) {
  return lista.includes(valor) ? lista.filter((v) => v !== valor) : [...lista, valor];
}

/**
 * Formulario controlado de filtros. No guarda estado propio:
 * recibe los valores por props y avisa cada cambio al padre con onCambiar.
 */
export default function Filtros({ valores, onCambiar, onLimpiar }) {
  return (
    <details className="filtros">
      <summary>Filtrar</summary>
      <form
        className="filtros__cuerpo"
        role="search"
        aria-label="Filtrar camisetas"
        onSubmit={(evento) => evento.preventDefault()}
      >
        <div className="campo">
          <label htmlFor="buscar">Buscar</label>
          <input
            id="buscar"
            type="search"
            placeholder="Nombre de la camiseta"
            autoComplete="off"
            value={valores.texto}
            onChange={(evento) => onCambiar({ ...valores, texto: evento.target.value })}
          />
        </div>

        <SelectorOpciones
          leyenda="Talla"
          nombre="talla"
          tipo="checkbox"
          opciones={opcionesTalla}
          seleccion={valores.tallas}
          onCambiar={(talla) => onCambiar({ ...valores, tallas: alternar(valores.tallas, talla) })}
        />

        <SelectorOpciones
          leyenda="Color"
          nombre="color"
          tipo="checkbox"
          opciones={opcionesColor}
          seleccion={valores.colores}
          onCambiar={(color) => onCambiar({ ...valores, colores: alternar(valores.colores, color) })}
        />

        <button className="boton" type="button" onClick={onLimpiar}>
          Limpiar filtros
        </button>
      </form>
    </details>
  );
}
