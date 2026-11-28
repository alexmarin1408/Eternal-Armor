/**
 * Grupo de "chips" (radio o checkbox) reutilizado en filtros y en el detalle.
 * Props:
 * - leyenda: texto del <legend>
 * - nombre: atributo name de los inputs
 * - tipo: 'radio' (una opción) o 'checkbox' (varias)
 * - opciones: [{ valor, etiqueta, muestra?, deshabilitada? }]
 * - seleccion: string (radio) o array (checkbox)
 * - onCambiar(valor): se llama al marcar/desmarcar
 */
export default function SelectorOpciones({ leyenda, nombre, tipo = 'radio', opciones, seleccion, onCambiar }) {
  function estaMarcada(valor) {
    return tipo === 'checkbox' ? seleccion.includes(valor) : seleccion === valor;
  }

  return (
    <fieldset className="grupo">
      <legend>{leyenda}</legend>
      <div className="opciones">
        {opciones.map((opcion) => (
          <label className="chip" key={opcion.valor}>
            <input
              type={tipo}
              name={nombre}
              value={opcion.valor}
              checked={estaMarcada(opcion.valor)}
              disabled={opcion.deshabilitada}
              onChange={() => onCambiar(opcion.valor)}
              aria-label={opcion.deshabilitada ? `${opcion.etiqueta}, agotada` : undefined}
            />
            <span>
              {opcion.muestra && <i className={`muestra muestra--${opcion.muestra}`} aria-hidden="true" />}
              {opcion.etiqueta}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
