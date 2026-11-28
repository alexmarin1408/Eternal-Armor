// Página de detalle: lee ?slug= de la URL, pinta el producto y permite elegir talla y color.
import { productos, TALLAS } from './datos.js';
import { formatearCOP, rutaImagen, coloresDe, nombreColor } from './utilidades.js';
import { agregarAlCarrito, leerCarrito } from './carrito.js';

const parametros = new URLSearchParams(location.search);
const producto = productos.find((p) => p.slug === parametros.get('slug'));

const contenedor = document.querySelector('#detalle');
const estadoNoEncontrado = document.querySelector('#no-encontrado');

// Selección actual del usuario
const seleccion = { color: null, talla: null };

function stockDe(color, talla) {
  return producto.stock[color]?.[talla] ?? 0;
}

function enCarrito(color, talla) {
  const id = `${producto.slug}-${color}-${talla}`;
  return leerCarrito().find((a) => a.id === id)?.cantidad ?? 0;
}

function pintarGaleria() {
  const color = nombreColor(seleccion.color).toLowerCase();
  document.querySelector('#galeria').innerHTML = ['frente', 'espalda']
    .map(
      (vista) => `
      <figure>
        <img src="${rutaImagen(producto.slug, seleccion.color, vista)}" width="800" height="1000"
             alt="Camiseta ${producto.nombre} color ${color}, vista ${vista === 'frente' ? 'frontal' : 'de la espalda'}">
      </figure>`
    )
    .join('');
}

function pintarColores() {
  const opciones = document.querySelector('#opciones-color');
  opciones.innerHTML = coloresDe(producto)
    .map(
      (color) => `
      <label class="chip">
        <input type="radio" name="color" value="${color}" ${color === seleccion.color ? 'checked' : ''}>
        <span><i class="muestra muestra--${color}" aria-hidden="true"></i>${nombreColor(color)}</span>
      </label>`
    )
    .join('');
}

/** Las tallas sin stock en el color elegido quedan deshabilitadas */
function pintarTallas() {
  const opciones = document.querySelector('#opciones-talla');
  opciones.innerHTML = TALLAS.map((talla) => {
    const agotada = stockDe(seleccion.color, talla) === 0;
    return `
      <label class="chip">
        <input type="radio" name="talla" value="${talla}" ${agotada ? 'disabled' : ''}
               ${talla === seleccion.talla ? 'checked' : ''}
               aria-label="Talla ${talla}${agotada ? ', agotada' : ''}">
        <span>${talla}</span>
      </label>`;
  }).join('');
}

/** Mensaje de stock y estado del botón según la selección */
function pintarEstado() {
  const textoStock = document.querySelector('#stock');
  const boton = document.querySelector('#agregar');

  if (!seleccion.talla) {
    textoStock.textContent = 'Elige una talla para ver las unidades disponibles.';
    boton.disabled = true;
    return;
  }

  const stock = stockDe(seleccion.color, seleccion.talla);
  const disponibles = stock - enCarrito(seleccion.color, seleccion.talla);

  if (disponibles <= 0) {
    textoStock.textContent = stock === 0
      ? 'Esta combinación está agotada.'
      : 'Ya tienes en el carrito todas las unidades disponibles.';
    boton.disabled = true;
  } else {
    textoStock.textContent = `${stock} ${stock === 1 ? 'unidad disponible' : 'unidades disponibles'} en ${nombreColor(seleccion.color).toLowerCase()} talla ${seleccion.talla}.`;
    boton.disabled = false;
  }
}

function pintarTodo() {
  pintarGaleria();
  pintarColores();
  pintarTallas();
  pintarEstado();
}

function iniciar() {
  if (!producto) {
    contenedor.hidden = true;
    estadoNoEncontrado.hidden = false;
    document.title = 'Producto no encontrado | Eternal Armor';
    return;
  }

  document.title = `${producto.nombre} | Eternal Armor`;
  document.querySelector('#miga-nombre').textContent = producto.nombre;
  document.querySelector('#nombre').textContent = producto.nombre;
  document.querySelector('#precio').innerHTML = `<data value="${producto.precio}">${formatearCOP(producto.precio)}</data> <small>COP</small>`;
  document.querySelector('#descripcion').textContent = producto.descripcion;
  document.querySelector('#corte').textContent = producto.corte === 'oversize' ? 'Corte oversize, hombro caído' : 'Corte regular';

  // Color inicial: el de la URL si existe; si no, el primero con stock
  const colores = coloresDe(producto);
  const colorUrl = parametros.get('color');
  seleccion.color = colores.includes(colorUrl)
    ? colorUrl
    : colores.find((c) => TALLAS.some((t) => stockDe(c, t) > 0)) ?? colores[0];

  pintarTodo();
  contenedor.hidden = false;
}

// Delegación de eventos: un solo listener para todos los radios del formulario
const formulario = document.querySelector('#form-variante');

formulario.addEventListener('change', (evento) => {
  const { name, value } = evento.target;
  if (name === 'color') {
    seleccion.color = value;
    // Si la talla elegida no existe en el nuevo color, se limpia
    if (seleccion.talla && stockDe(value, seleccion.talla) === 0) seleccion.talla = null;
    pintarTodo();
    formulario.querySelector(`input[name="color"][value="${value}"]`).focus();
  }
  if (name === 'talla') {
    seleccion.talla = value;
    pintarEstado();
  }
});

formulario.addEventListener('submit', (evento) => {
  evento.preventDefault();
  const mensaje = document.querySelector('#mensaje');

  // Validación: color y talla elegidos y con stock
  if (!seleccion.color || !seleccion.talla) {
    mensaje.textContent = 'Elige color y talla antes de agregar.';
    return;
  }
  const stock = stockDe(seleccion.color, seleccion.talla);
  if (stock === 0) {
    mensaje.textContent = 'Esta combinación está agotada.';
    return;
  }

  const agregadas = agregarAlCarrito({
    id: `${producto.slug}-${seleccion.color}-${seleccion.talla}`,
    slug: producto.slug,
    nombre: producto.nombre,
    color: seleccion.color,
    talla: seleccion.talla,
    precio: producto.precio,
    imagen: rutaImagen(producto.slug, seleccion.color),
    stock,
  });

  mensaje.innerHTML = agregadas > 0
    ? `Agregaste ${producto.nombre} (${nombreColor(seleccion.color)}, ${seleccion.talla}) al carrito. <a href="carrito.html">Ver carrito</a>`
    : 'No hay más unidades disponibles de esta variante.';
  pintarEstado();
});

iniciar();
