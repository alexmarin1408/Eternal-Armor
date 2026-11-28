// Reglas del carrito como funciones puras: reciben la lista actual y DEVUELVEN UNA NUEVA.
// React necesita arreglos nuevos para detectar el cambio de estado (inmutabilidad).
// Cada artículo: { id, slug, nombre, color, talla, precio, imagen, stock, cantidad }.

export const CLAVE_CARRITO = 'eternal-armor:carrito';
export const ENVIO_GRATIS_DESDE = 200000;
export const COSTO_ENVIO = 12000;

/** Agrega una variante; si ya está, suma sin superar el stock */
export function agregarArticulo(articulos, articulo, cantidad = 1) {
  const existente = articulos.find((a) => a.id === articulo.id);

  if (existente) {
    return articulos.map((a) =>
      a.id === articulo.id
        ? { ...a, stock: articulo.stock, cantidad: Math.min(a.cantidad + cantidad, articulo.stock) }
        : a
    );
  }

  const cantidadFinal = Math.min(cantidad, articulo.stock);
  if (cantidadFinal <= 0) return articulos;
  return [...articulos, { ...articulo, cantidad: cantidadFinal }];
}

/** Cambia la cantidad entre 1 y el stock; con 0 o menos elimina el artículo */
export function cambiarCantidad(articulos, id, cantidad) {
  if (!Number.isFinite(cantidad) || cantidad <= 0) return eliminarArticulo(articulos, id);
  return articulos.map((a) =>
    a.id === id ? { ...a, cantidad: Math.min(Math.floor(cantidad), a.stock) } : a
  );
}

export function eliminarArticulo(articulos, id) {
  return articulos.filter((a) => a.id !== id);
}

export function cantidadEnCarrito(articulos, id) {
  return articulos.find((a) => a.id === id)?.cantidad ?? 0;
}

export function contarArticulos(articulos) {
  let total = 0;
  for (const articulo of articulos) {
    total += articulo.cantidad;
  }
  return total;
}

export function calcularSubtotal(articulos) {
  return articulos.reduce((suma, a) => suma + a.precio * a.cantidad, 0);
}

export function calcularEnvio(subtotal) {
  if (subtotal === 0 || subtotal >= ENVIO_GRATIS_DESDE) return 0;
  return COSTO_ENVIO;
}

/* ---------- Persistencia en localStorage ---------- */

export function leerCarritoGuardado() {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE_CARRITO));
    return Array.isArray(guardado) ? guardado : [];
  } catch {
    return []; // dato corrupto o almacenamiento bloqueado
  }
}

export function guardarCarrito(articulos) {
  try {
    localStorage.setItem(CLAVE_CARRITO, JSON.stringify(articulos));
  } catch {
    // modo privado o almacenamiento lleno: el carrito sigue en memoria
  }
}
