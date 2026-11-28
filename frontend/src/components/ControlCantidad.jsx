/**
 * Control − [n] + para la cantidad. Props:
 * - id, etiqueta: para asociar el <label> accesible
 * - valor, maximo: cantidad actual y stock disponible
 * - onCambiar(nuevaCantidad)
 */
export default function ControlCantidad({ id, etiqueta, valor, maximo, onCambiar }) {
  function alEscribir(evento) {
    const numero = parseInt(evento.target.value, 10);
    if (numero >= 1) onCambiar(Math.min(numero, maximo));
  }

  return (
    <div className="cantidad">
      <button
        type="button"
        className="cantidad__boton"
        aria-label={`Quitar una unidad de ${etiqueta}`}
        disabled={valor <= 1}
        onClick={() => onCambiar(valor - 1)}
      >
        −
      </button>
      <label className="visually-hidden" htmlFor={id}>Cantidad de {etiqueta}</label>
      <input
        id={id}
        className="cantidad__valor"
        type="number"
        inputMode="numeric"
        min="1"
        max={maximo}
        value={valor}
        onChange={alEscribir}
      />
      <button
        type="button"
        className="cantidad__boton"
        aria-label={`Agregar una unidad de ${etiqueta}`}
        disabled={valor >= maximo}
        onClick={() => onCambiar(valor + 1)}
      >
        +
      </button>
    </div>
  );
}
