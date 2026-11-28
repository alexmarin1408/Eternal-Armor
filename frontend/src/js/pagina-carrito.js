// Página del carrito: lista de artículos, cantidades, subtotal y formulario de pedido.
import {
  leerCarrito,
  cambiarCantidad,
  eliminarDelCarrito,
  vaciarCarrito,
  contarArticulos,
  calcularSubtotal,
  calcularEnvio,
  ENVIO_GRATIS_DESDE,
} from './carrito.js';
import { formatearCOP, nombreColor } from './utilidades.js';
import { validarPedido } from './validacion.js';

const lista = document.querySelector('#lista-carrito');
const vacio = document.querySelector('#carrito-vacio');
const resumen = document.querySelector('#resumen');
const formulario = document.querySelector('#form-pedido');
const confirmacion = document.querySelector('#confirmacion');
const anuncio = document.querySelector('#anuncio');

function crearFila(articulo) {
  const fila = document.createElement('li');
  fila.className = 'linea';
  fila.dataset.id = articulo.id;
  fila.innerHTML = `
    <a class="linea__media" href="producto.html?slug=${articulo.slug}&color=${articulo.color}">
      <img src="${articulo.imagen}" width="800" height="1000"
           alt="Camiseta ${articulo.nombre} color ${nombreColor(articulo.color).toLowerCase()}">
    </a>
    <div class="linea__info">
      <h3 class="linea__nombre">${articulo.nombre}</h3>
      <p>${nombreColor(articulo.color)} · Talla ${articulo.talla}</p>
      <p>${formatearCOP(articulo.precio)} c/u</p>
      <div class="cantidad">
        <button type="button" class="cantidad__boton" data-accion="restar"
                aria-label="Quitar una unidad de ${articulo.nombre}"
                ${articulo.cantidad <= 1 ? 'disabled' : ''}>−</button>
        <label class="visually-hidden" for="cant-${articulo.id}">Cantidad de ${articulo.nombre}</label>
        <input id="cant-${articulo.id}" class="cantidad__valor" type="number" inputmode="numeric"
               min="1" max="${articulo.stock}" value="${articulo.cantidad}" data-accion="escribir">
        <button type="button" class="cantidad__boton" data-accion="sumar"
                aria-label="Agregar una unidad de ${articulo.nombre}"
                ${articulo.cantidad >= articulo.stock ? 'disabled' : ''}>+</button>
      </div>
      ${articulo.cantidad >= articulo.stock ? `<p class="disponibilidad">Máximo disponible: ${articulo.stock}</p>` : ''}
    </div>
    <div class="linea__acciones">
      <p class="linea__total">${formatearCOP(articulo.precio * articulo.cantidad)}</p>
      <button type="button" class="enlace-boton" data-accion="eliminar">Eliminar</button>
    </div>`;
  return fila;
}

function renderizar() {
  const articulos = leerCarrito();
  const hayArticulos = articulos.length > 0;

  lista.replaceChildren(...articulos.map(crearFila));
  lista.hidden = !hayArticulos;
  vacio.hidden = hayArticulos;
  resumen.hidden = !hayArticulos;

  const subtotal = calcularSubtotal(articulos);
  const envio = calcularEnvio(subtotal);
  document.querySelector('#cantidad-total').textContent = contarArticulos(articulos);
  document.querySelector('#subtotal').textContent = formatearCOP(subtotal);
  document.querySelector('#envio').textContent = envio === 0 ? 'Gratis' : formatearCOP(envio);
  document.querySelector('#total').textContent = formatearCOP(subtotal + envio);

  const faltante = ENVIO_GRATIS_DESDE - subtotal;
  document.querySelector('#aviso-envio').textContent =
    faltante > 0 ? `Te faltan ${formatearCOP(faltante)} para el envío gratis.` : 'Tu pedido tiene envío gratis.';
}

// Delegación de eventos: un listener en la lista atiende los botones de todas las filas
lista.addEventListener('click', (evento) => {
  const boton = evento.target.closest('button[data-accion]');
  if (!boton) return;
  const fila = boton.closest('.linea');
  const id = fila.dataset.id;
  const articulo = leerCarrito().find((a) => a.id === id);
  if (!articulo) return;

  if (boton.dataset.accion === 'sumar') cambiarCantidad(id, articulo.cantidad + 1);
  if (boton.dataset.accion === 'restar') cambiarCantidad(id, articulo.cantidad - 1);
  if (boton.dataset.accion === 'eliminar') {
    eliminarDelCarrito(id);
    anuncio.textContent = `${articulo.nombre} talla ${articulo.talla} eliminada del carrito.`;
  }

  renderizar();
  // Mantiene el foco en el mismo control después de volver a pintar (uso con teclado)
  const mismaFila = lista.querySelector(`[data-id="${id}"]`);
  const mismoBoton = mismaFila?.querySelector(`[data-accion="${boton.dataset.accion}"]`);
  if (mismoBoton && !mismoBoton.disabled) mismoBoton.focus();
  else if (mismaFila) mismaFila.querySelector('.cantidad__valor').focus();
  else (lista.querySelector('.cantidad__valor') ?? document.querySelector('#titulo-carrito')).focus();
});

lista.addEventListener('change', (evento) => {
  if (evento.target.dataset.accion !== 'escribir') return;
  const id = evento.target.closest('.linea').dataset.id;
  const valor = Number(evento.target.value);
  cambiarCantidad(id, Number.isFinite(valor) && valor >= 1 ? valor : 1);
  renderizar();
});

/* ---------- Formulario de pedido ---------- */

function mostrarErrores(errores) {
  for (const campo of formulario.querySelectorAll('[name]')) {
    const mensaje = errores[campo.name] ?? '';
    const salida = formulario.querySelector(`#error-${campo.name}`);
    campo.setAttribute('aria-invalid', mensaje ? 'true' : 'false');
    if (salida) salida.textContent = mensaje;
  }
}

/** Número de pedido local de demostración. En la etapa 5 lo asigna la base de datos. */
function generarNumeroPedido() {
  const fecha = new Date().toISOString().slice(0, 10).replaceAll('-', '');
  const aleatorio = Math.floor(Math.random() * 9000 + 1000);
  return `EA-${fecha}-${aleatorio}`;
}

formulario.addEventListener('submit', (evento) => {
  evento.preventDefault();
  const datos = Object.fromEntries(new FormData(formulario));
  const errores = validarPedido(datos);
  mostrarErrores(errores);

  const camposConError = Object.keys(errores);
  if (camposConError.length > 0) {
    formulario.querySelector(`[name="${camposConError[0]}"]`).focus();
    return;
  }

  const articulos = leerCarrito();
  if (articulos.length === 0) return;

  const numero = generarNumeroPedido();
  const total = calcularSubtotal(articulos) + calcularEnvio(calcularSubtotal(articulos));
  vaciarCarrito();
  formulario.reset();

  document.querySelector('#carrito').hidden = true;
  confirmacion.hidden = false;
  document.querySelector('#numero-pedido').textContent = numero;
  document.querySelector('#resumen-pedido').textContent =
    `${datos.nombre.trim()}, recibimos tu pedido por ${formatearCOP(total)}. Te escribiremos a ${datos.email.trim()}.`;
  confirmacion.querySelector('h2').focus();
});

// Validación en vivo: al salir de un campo con error se revisa de nuevo
formulario.addEventListener('focusout', (evento) => {
  const campo = evento.target;
  if (campo.getAttribute('aria-invalid') !== 'true') return;
  const errores = validarPedido(Object.fromEntries(new FormData(formulario)));
  campo.setAttribute('aria-invalid', errores[campo.name] ? 'true' : 'false');
  formulario.querySelector(`#error-${campo.name}`).textContent = errores[campo.name] ?? '';
});

// Si el carrito cambia en otra pestaña, se vuelve a pintar
window.addEventListener('storage', renderizar);

renderizar();
