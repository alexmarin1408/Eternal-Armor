// Página de catálogo: carga, filtros, orden y estados (carga, error, sin resultados).
import { productos } from './datos.js';
import {
  formatearCOP,
  rutaImagen,
  coloresDe,
  tallasDisponibles,
  disponibilidad,
  nombreColor,
  filtrarProductos,
  ordenarProductos,
} from './utilidades.js';
import './carrito.js'; // pinta el contador del encabezado

const formulario = document.querySelector('#filtros');
const selectorOrden = document.querySelector('#orden');
const grilla = document.querySelector('#grilla');
const contador = document.querySelector('#total-resultados');
const estadoCarga = document.querySelector('#estado-carga');
const estadoError = document.querySelector('#estado-error');
const estadoVacio = document.querySelector('#estado-vacio');
const botonReintentar = document.querySelector('#reintentar');

let catalogo = []; // productos ya cargados

/**
 * Simula una petición a un servidor (en la etapa 4 será fetch a la API).
 * Agrega ?simularError=1 a la URL para probar el estado de error.
 */
function obtenerProductos() {
  const simularError = new URLSearchParams(location.search).has('simularError');
  return new Promise((resolver, rechazar) => {
    setTimeout(() => {
      if (simularError) rechazar(new Error('Error simulado de red'));
      else resolver(productos);
    }, 600);
  });
}

/** Lee el formulario de filtros y devuelve un objeto simple */
function leerFiltros() {
  const datos = new FormData(formulario);
  return {
    texto: datos.get('q') ?? '',
    tallas: datos.getAll('talla'),
    colores: datos.getAll('color'),
  };
}

function crearTarjeta(producto, filtros) {
  // Si se filtró por color, la foto muestra ese color cuando el producto lo tiene
  const colores = coloresDe(producto);
  const colorFoto = filtros.colores.find((c) => colores.includes(c)) ?? colores[0];
  const estado = disponibilidad(producto);
  const tallas = tallasDisponibles(producto);

  const item = document.createElement('li');
  item.className = estado.agotado ? 'tarjeta tarjeta--agotada' : 'tarjeta';

  let etiqueta = '';
  if (estado.agotado) etiqueta = '<span class="etiqueta etiqueta--agotado">Agotado</span>';
  else if (producto.nuevo) etiqueta = '<span class="etiqueta">Nuevo</span>';
  else if (producto.corte === 'oversize') etiqueta = '<span class="etiqueta">Oversize</span>';

  item.innerHTML = `
    <a class="tarjeta__enlace" href="producto.html?slug=${producto.slug}&color=${colorFoto}">
      <div class="tarjeta__media">
        <img src="${rutaImagen(producto.slug, colorFoto)}" width="800" height="1000" loading="lazy"
             alt="Camiseta ${producto.nombre} en color ${nombreColor(colorFoto).toLowerCase()}, vista frontal">
        ${etiqueta}
      </div>
      <div class="tarjeta__info">
        <h3 class="tarjeta__nombre">${producto.nombre}</h3>
        <p class="tarjeta__precio"><data value="${producto.precio}">${formatearCOP(producto.precio)}</data></p>
        <p class="disponibilidad ${estado.agotado ? 'disponibilidad--agotado' : ''}">
          ${estado.texto}${tallas.length ? ' · ' + tallas.join(' ') : ''}
        </p>
        <p class="tarjeta__colores">${colores.length} ${colores.length === 1 ? 'color' : 'colores'}</p>
      </div>
    </a>`;
  return item;
}

/** Aplica filtros y orden, y decide qué estado mostrar */
function renderizar() {
  const filtros = leerFiltros();
  const visibles = ordenarProductos(filtrarProductos(catalogo, filtros), selectorOrden.value);

  grilla.replaceChildren(...visibles.map((p) => crearTarjeta(p, filtros)));
  contador.textContent = visibles.length;
  estadoVacio.hidden = visibles.length > 0;
  grilla.hidden = visibles.length === 0;
}

async function cargarCatalogo() {
  estadoCarga.hidden = false;
  estadoError.hidden = true;
  grilla.hidden = true;
  estadoVacio.hidden = true;
  contador.textContent = '…';

  try {
    catalogo = await obtenerProductos();
    renderizar();
  } catch (error) {
    console.error(error);
    estadoError.hidden = false;
    contador.textContent = '0';
  } finally {
    estadoCarga.hidden = true;
  }
}

// Eventos: cualquier cambio en los filtros o el orden vuelve a pintar la lista
formulario.addEventListener('input', renderizar);
selectorOrden.addEventListener('change', renderizar);
formulario.addEventListener('submit', (evento) => evento.preventDefault());
// "reset" ocurre antes de limpiar los campos: se espera un ciclo para leerlos ya vacíos
formulario.addEventListener('reset', () => setTimeout(renderizar));
botonReintentar.addEventListener('click', () => {
  history.replaceState(null, '', location.pathname); // quita ?simularError
  cargarCatalogo();
});
document.querySelector('#limpiar-vacio').addEventListener('click', () => formulario.reset());

cargarCatalogo();
