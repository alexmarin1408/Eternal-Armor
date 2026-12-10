import { useState } from 'react';
import { TALLAS, COLORES } from '../../lib/datos.js';
import FotosProducto from './FotosProducto.jsx';

const ESTAMPADOS = ['liso', 'escudo', 'monograma', 'palabra', 'calle', 'franjas', 'luna', 'concreto'];

/** Estado inicial del formulario a partir de un producto (editar) o vacío (crear) */
function estadoInicial(producto) {
  const stock = {};
  for (const color of Object.keys(COLORES)) {
    stock[color] = {};
    for (const talla of TALLAS) stock[color][talla] = '0';
  }
  const colores = [];
  for (const variante of producto?.variantes ?? []) {
    stock[variante.color][variante.talla] = String(variante.stock);
    if (!colores.includes(variante.color)) colores.push(variante.color);
  }
  return {
    nombre: producto?.nombre ?? '',
    descripcion: producto?.descripcion ?? '',
    precio: producto ? String(producto.precio) : '',
    corte: producto?.corte ?? 'regular',
    estampado: producto?.estampado ?? 'liso',
    nuevo: producto?.nuevo ?? true,
    activo: producto?.activo ?? true,
    destacado: producto?.destacado ?? null,
    colores: colores.length ? colores : ['negro'],
    stock,
  };
}

/**
 * Crear o editar una camiseta con su precio y el stock de cada talla y color.
 * Props: producto (null para crear), token, onGuardar(datos) async, onCancelar(), onFotos(producto)
 */
export default function FormularioProducto({ producto, token, onGuardar, onCancelar, onFotos }) {
  const [form, setForm] = useState(() => estadoInicial(producto));
  const [errores, setErrores] = useState({});
  const [enviando, setEnviando] = useState(false);
  const [errorServidor, setErrorServidor] = useState('');

  const actualizar = (campo, valor) => setForm((anterior) => ({ ...anterior, [campo]: valor }));

  function alternarColor(color) {
    const colores = form.colores.includes(color)
      ? form.colores.filter((c) => c !== color)
      : [...form.colores, color];
    actualizar('colores', colores);
  }

  function cambiarStock(color, talla, valor) {
    setForm((anterior) => ({
      ...anterior,
      stock: { ...anterior.stock, [color]: { ...anterior.stock[color], [talla]: valor } },
    }));
  }

  /** Validación básica en el navegador; el servidor valida de nuevo */
  function validar() {
    const encontrados = {};
    if (form.nombre.trim().length < 3) encontrados.nombre = 'Mínimo 3 caracteres.';
    const precio = Number(form.precio);
    if (!Number.isInteger(precio) || precio < 10000) encontrados.precio = 'Entero en pesos, desde $10.000.';
    if (form.colores.length === 0) encontrados.variantes = 'Elige al menos un color.';
    for (const color of form.colores) {
      for (const talla of TALLAS) {
        const unidades = Number(form.stock[color][talla]);
        if (!Number.isInteger(unidades) || unidades < 0) encontrados.variantes = `Stock inválido en ${color} ${talla}.`;
      }
    }
    return encontrados;
  }

  async function alEnviar(evento) {
    evento.preventDefault();
    setErrorServidor('');
    const encontrados = validar();
    setErrores(encontrados);
    if (Object.keys(encontrados).length > 0) return;

    // Cada color elegido × cada talla = una variante
    const variantes = form.colores.flatMap((color) =>
      TALLAS.map((talla) => ({ color, talla, stock: Number(form.stock[color][talla]) }))
    );

    setEnviando(true);
    try {
      await onGuardar({
        nombre: form.nombre.trim(),
        descripcion: form.descripcion.trim(),
        precio: Number(form.precio),
        corte: form.corte,
        estampado: form.estampado,
        nuevo: form.nuevo,
        activo: form.activo,
        destacado: form.destacado,
        variantes,
      });
    } catch (error) {
      setErrorServidor(error.message);
      if (error.detalles && typeof error.detalles === 'object') setErrores(error.detalles);
      setEnviando(false);
    }
  }

  return (
    <form className="panel formulario-producto" onSubmit={alEnviar} noValidate aria-labelledby="form-producto-titulo">
      <h2 id="form-producto-titulo" className="resumen__titulo">
        {producto ? `Editar: ${producto.nombre}` : 'Nueva camiseta'}
      </h2>

      <div className="formulario-producto__grilla">
        <div className="campo">
          <label htmlFor="p-nombre">Nombre</label>
          <input id="p-nombre" value={form.nombre} onChange={(e) => actualizar('nombre', e.target.value)} aria-invalid={Boolean(errores.nombre)} aria-describedby="p-nombre-error" />
          <p id="p-nombre-error" className="error">{errores.nombre}</p>
        </div>
        <div className="campo">
          <label htmlFor="p-precio">Precio (COP, entero)</label>
          <input id="p-precio" type="number" inputMode="numeric" min="10000" step="100" value={form.precio} onChange={(e) => actualizar('precio', e.target.value)} aria-invalid={Boolean(errores.precio)} aria-describedby="p-precio-error" />
          <p id="p-precio-error" className="error">{errores.precio}</p>
        </div>
        <div className="campo">
          <label htmlFor="p-corte">Corte</label>
          <select id="p-corte" value={form.corte} onChange={(e) => actualizar('corte', e.target.value)}>
            <option value="regular">Regular</option>
            <option value="oversize">Oversize</option>
          </select>
        </div>
        <div className="campo">
          <label htmlFor="p-estampado">Estampado</label>
          <select id="p-estampado" value={form.estampado} onChange={(e) => actualizar('estampado', e.target.value)}>
            {ESTAMPADOS.map((e) => <option key={e} value={e}>{e}</option>)}
          </select>
        </div>
      </div>

      <div className="campo">
        <label htmlFor="p-descripcion">Descripción</label>
        <textarea id="p-descripcion" rows="3" maxLength="500" value={form.descripcion} onChange={(e) => actualizar('descripcion', e.target.value)} />
      </div>

      <label className="casilla">
        <input type="checkbox" checked={form.nuevo} onChange={(e) => actualizar('nuevo', e.target.checked)} /> Marcar como nueva
      </label>

      <fieldset className="grupo">
        <legend>Colores y stock por talla</legend>
        <div className="opciones">
          {Object.entries(COLORES).map(([color, etiqueta]) => (
            <label className="chip" key={color}>
              <input type="checkbox" checked={form.colores.includes(color)} onChange={() => alternarColor(color)} />
              <span><i className={`muestra muestra--${color}`} aria-hidden="true" />{etiqueta}</span>
            </label>
          ))}
        </div>

        {form.colores.length > 0 && (
          <table className="tabla tabla--stock">
            <caption className="visually-hidden">Unidades por color y talla</caption>
            <thead>
              <tr>
                <th scope="col">Color</th>
                {TALLAS.map((talla) => <th scope="col" key={talla}>{talla}</th>)}
              </tr>
            </thead>
            <tbody>
              {form.colores.map((color) => (
                <tr key={color}>
                  <th scope="row">{COLORES[color]}</th>
                  {TALLAS.map((talla) => (
                    <td key={talla}>
                      <input
                        type="number"
                        min="0"
                        inputMode="numeric"
                        aria-label={`Stock ${COLORES[color]} talla ${talla}`}
                        value={form.stock[color][talla]}
                        onChange={(e) => cambiarStock(color, talla, e.target.value)}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <p className="error">{errores.variantes}</p>
      </fieldset>

      {producto ? (
        <FotosProducto producto={producto} token={token} onCambio={onFotos} />
      ) : (
        <p className="disponibilidad">Guarda la camiseta y luego ábrela con «Editar» para subir sus fotos.</p>
      )}

      {errorServidor && <p className="error error--bloque" role="alert">{errorServidor}</p>}
      <div className="acciones">
        <button className="boton" type="submit" disabled={enviando}>{enviando ? 'Guardando…' : 'Guardar'}</button>
        <button className="boton boton--secundario" type="button" onClick={onCancelar}>Cancelar</button>
      </div>
    </form>
  );
}
