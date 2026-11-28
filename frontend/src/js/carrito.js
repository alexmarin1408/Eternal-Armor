// Estado del carrito guardado en localStorage.
// Cada artículo es un objeto { id, slug, nombre, color, talla, precio, imagen, stock, cantidad }.
// El precio guardado solo sirve para mostrarlo: en la etapa 5 el servidor recalcula el total.

const CLAVE = 'eternal-armor:carrito';

export function leerCarrito() {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE));
    return Array.isArray(guardado) ? guardado : [];
  } catch {
    return []; // dato corrupto o almacenamiento bloqueado: empezamos vacío
  }
}

function guardarCarrito(articulos) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(articulos));
  } catch {
    // modo privado o almacenamiento lleno: el carrito sigue en memoria esta visita
  }
  actualizarContador(articulos);
  return articulos;
}

/** Agrega una variante. Si ya existe suma la cantidad sin superar el stock. */
export function agregarAlCarrito(articulo, cantidad = 1) {
  const articulos = leerCarrito();
  const existente = articulos.find((a) => a.id === articulo.id);

  if (existente) {
    const nuevaCantidad = Math.min(existente.cantidad + cantidad, articulo.stock);
    const agregadas = nuevaCantidad - existente.cantidad;
    existente.cantidad = nuevaCantidad;
    existente.stock = articulo.stock;
    guardarCarrito(articulos);
    return agregadas;
  }

  const agregadas = Math.min(cantidad, articulo.stock);
  if (agregadas > 0) {
    articulos.push({ ...articulo, cantidad: agregadas });
    guardarCarrito(articulos);
  }
  return agregadas;
}

/** Cambia la cantidad (entre 1 y el stock). Con 0 o menos elimina el artículo. */
export function cambiarCantidad(id, cantidad) {
  const articulos = leerCarrito();
  const articulo = articulos.find((a) => a.id === id);
  if (!articulo) return articulos;
  if (cantidad <= 0) return eliminarDelCarrito(id);
  articulo.cantidad = Math.min(Math.floor(cantidad), articulo.stock);
  return guardarCarrito(articulos);
}

export function eliminarDelCarrito(id) {
  return guardarCarrito(leerCarrito().filter((a) => a.id !== id));
}

export function vaciarCarrito() {
  return guardarCarrito([]);
}

export function contarArticulos(articulos = leerCarrito()) {
  let total = 0;
  for (const articulo of articulos) {
    total += articulo.cantidad;
  }
  return total;
}

export function calcularSubtotal(articulos = leerCarrito()) {
  return articulos.reduce((suma, a) => suma + a.precio * a.cantidad, 0);
}

export const ENVIO_GRATIS_DESDE = 200000;
export const COSTO_ENVIO = 12000;

export function calcularEnvio(subtotal) {
  if (subtotal === 0 || subtotal >= ENVIO_GRATIS_DESDE) return 0;
  return COSTO_ENVIO;
}

/** Sincroniza el número del encabezado en cualquier página */
export function actualizarContador(articulos = leerCarrito()) {
  const cantidad = contarArticulos(articulos);
  document.querySelectorAll('.carrito-contador').forEach((elemento) => {
    elemento.textContent = cantidad;
  });
}

// Al cargar cualquier página que importe este módulo se pinta el contador
actualizarContador();

// Si el carrito cambia en otra pestaña, también se actualiza aquí
window.addEventListener('storage', (evento) => {
  if (evento.key === CLAVE) actualizarContador();
});
