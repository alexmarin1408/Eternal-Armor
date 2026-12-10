import { useState } from 'react';
import { admin } from '../../lib/api.js';
import { COLORES } from '../../lib/datos.js';
import { coloresDe, imagenDe, usarImagenGenerica } from '../../lib/utilidades.js';

const VISTAS = { frente: 'Frente', espalda: 'Espalda' };
const ANCHO_MAXIMO = 1200;
const ALTO_MAXIMO = 1500;
const BYTES_MAXIMOS = 4 * 1024 * 1024;

/**
 * Reduce la foto en el navegador antes de subirla (máximo 1200 × 1500 px, formato WebP).
 * Así una foto de celular de 5 MB queda en unos cientos de KB y la tienda carga rápido.
 */
async function prepararImagen(archivo) {
  if (!archivo.type.startsWith('image/')) throw new Error('Elige un archivo de imagen (JPG, PNG o WebP).');
  const imagen = await createImageBitmap(archivo);
  const escala = Math.min(1, ANCHO_MAXIMO / imagen.width, ALTO_MAXIMO / imagen.height);
  const lienzo = document.createElement('canvas');
  lienzo.width = Math.round(imagen.width * escala);
  lienzo.height = Math.round(imagen.height * escala);
  lienzo.getContext('2d').drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
  imagen.close();

  const comoBlob = (tipo) => new Promise((listo) => lienzo.toBlob(listo, tipo, 0.85));
  let blob = await comoBlob('image/webp');
  // Algunos navegadores no generan WebP: en ese caso se usa JPG
  if (!blob || blob.type !== 'image/webp') blob = await comoBlob('image/jpeg');
  if (!blob) throw new Error('No se pudo procesar la imagen.');
  if (blob.size > BYTES_MAXIMOS) throw new Error('La imagen sigue pesando más de 4 MB. Prueba con otra.');
  return blob;
}

/**
 * Fotos reales de una camiseta: una por color y vista. Cada foto se sube en cuanto se elige,
 * sin esperar al botón Guardar del formulario.
 * Props: producto (con id), token, onCambio(productoActualizado)
 */
export default function FotosProducto({ producto, token, onCambio }) {
  const [actual, setActual] = useState(producto);
  const [ocupada, setOcupada] = useState(null); // "negro-frente" mientras sube o borra
  const [mensaje, setMensaje] = useState('');

  async function ejecutar(clave, accion, textoExito) {
    setOcupada(clave);
    setMensaje('');
    try {
      const actualizado = await accion();
      setActual(actualizado);
      onCambio?.(actualizado);
      setMensaje(textoExito);
    } catch (error) {
      setMensaje(`Error: ${error.message}`);
    } finally {
      setOcupada(null);
    }
  }

  function subir(color, vista, evento) {
    const archivo = evento.target.files?.[0];
    evento.target.value = ''; // permite volver a elegir el mismo archivo
    if (!archivo) return;
    const nombre = `${COLORES[color]} ${VISTAS[vista].toLowerCase()}`;
    ejecutar(
      `${color}-${vista}`,
      async () => admin.subirFoto(token, actual.id, color, vista, await prepararImagen(archivo)),
      `Foto de ${nombre} guardada.`
    );
  }

  function quitar(color, vista) {
    const nombre = `${COLORES[color]} ${VISTAS[vista].toLowerCase()}`;
    if (!window.confirm(`¿Quitar la foto de ${nombre}? Se volverá a mostrar el dibujo.`)) return;
    ejecutar(`${color}-${vista}`, () => admin.eliminarFoto(token, actual.id, color, vista), `Foto de ${nombre} quitada.`);
  }

  const colores = coloresDe(actual);

  return (
    <fieldset className="grupo">
      <legend>Fotos</legend>
      <p className="disponibilidad">
        JPG, PNG o WebP. Se recomiendan fotos verticales (4:5). Si un color no tiene foto, la tienda muestra el dibujo.
      </p>
      <div className="fotos">
        {colores.map((color) => (
          <div className="fotos__color" key={color}>
            <h3>{COLORES[color]}</h3>
            <div className="fotos__vistas">
              {Object.entries(VISTAS).map(([vista, etiqueta]) => {
                const clave = `${color}-${vista}`;
                const tieneFoto = Boolean(actual.fotos?.[color]?.[vista]);
                const cargando = ocupada === clave;
                return (
                  <figure key={vista} className={cargando ? 'foto foto--cargando' : 'foto'}>
                    <img
                      src={imagenDe(actual, color, vista)}
                      onError={usarImagenGenerica(color, vista)}
                      alt={`${actual.nombre} ${COLORES[color].toLowerCase()}, ${etiqueta.toLowerCase()}`}
                    />
                    <figcaption>{etiqueta} · {cargando ? 'Guardando…' : tieneFoto ? 'Foto' : 'Dibujo'}</figcaption>
                    <div className="foto__acciones">
                      <label className="foto__subir enlace-boton">
                        {tieneFoto ? 'Cambiar' : 'Subir foto'}
                        <span className="visually-hidden"> de {COLORES[color]} {etiqueta}</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          disabled={Boolean(ocupada)}
                          onChange={(evento) => subir(color, vista, evento)}
                        />
                      </label>
                      {tieneFoto && (
                        <button type="button" className="enlace-boton" disabled={Boolean(ocupada)} onClick={() => quitar(color, vista)}>
                          Quitar<span className="visually-hidden"> foto de {COLORES[color]} {etiqueta}</span>
                        </button>
                      )}
                    </div>
                  </figure>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <p className="mensaje" role="status">{mensaje}</p>
    </fieldset>
  );
}
