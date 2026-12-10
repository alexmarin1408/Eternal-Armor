// Funciones puras reutilizables: formato de precios, variantes, stock y filtros.
import { TALLAS, COLORES } from './datos.js';

const formatoCOP = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
});

/** 74900 → "$ 74.900" */
export function formatearCOP(valor) {
  return formatoCOP.format(valor);
}

/** Ruta de la imagen de un producto en un color y vista (frente | espalda) */
export function rutaImagen(slug, color, vista = 'frente') {
  return `/img/productos/${slug}-${color}-${vista}.svg`;
}

/**
 * Imagen de una camiseta: la foto real subida desde administración si existe;
 * si no, el dibujo SVG de ese color.
 */
export function imagenDe(producto, color, vista = 'frente') {
  return producto.fotos?.[color]?.[vista] ?? rutaImagen(producto.slug, color, vista);
}

/**
 * Manejador onError para <img>: si la camiseta no tiene foto propia (por ejemplo, recién creada
 * desde administración), se muestra la imagen genérica de su color. Solo se intenta una vez.
 */
export function usarImagenGenerica(color, vista = 'frente') {
  return (evento) => {
    const respaldo = `/img/productos/generica-${color}-${vista}.svg`;
    if (!evento.currentTarget.src.endsWith(respaldo)) evento.currentTarget.src = respaldo;
  };
}

/** Variantes que envía la API: [{ id, color, talla, stock }] */
export function variantesDe(producto) {
  return producto.variantes ?? [];
}

/** Colores sin repetir, en el orden en que aparecen las variantes */
export function coloresDe(producto) {
  const colores = [];
  for (const variante of variantesDe(producto)) {
    if (!colores.includes(variante.color)) colores.push(variante.color);
  }
  return colores;
}

export function varianteDe(producto, color, talla) {
  return variantesDe(producto).find((v) => v.color === color && v.talla === talla) ?? null;
}

export function stockDe(producto, color, talla) {
  return varianteDe(producto, color, talla)?.stock ?? 0;
}

export function stockTotal(producto) {
  return variantesDe(producto).reduce((suma, variante) => suma + variante.stock, 0);
}

/** Tallas que tienen al menos una unidad en cualquier color */
export function tallasDisponibles(producto) {
  return TALLAS.filter((talla) =>
    variantesDe(producto).some((v) => v.talla === talla && v.stock > 0)
  );
}

/** Texto y tipo de disponibilidad para mostrar en la tarjeta */
export function disponibilidad(producto) {
  const total = stockTotal(producto);
  if (total === 0) return { texto: 'Agotado', agotado: true };
  if (total <= 5) return { texto: 'Últimas unidades', agotado: false };
  return { texto: 'Disponible', agotado: false };
}

export function nombreColor(color) {
  return COLORES[color] ?? color;
}

/** Quita tildes y pasa a minúsculas para comparar textos ("Básica" ≈ "basica") */
export function normalizar(texto) {
  return texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

/**
 * Filtra el catálogo.
 * - texto: coincide con el nombre (sin tildes ni mayúsculas)
 * - colores: el producto se ofrece en alguno de esos colores
 * - tallas: existe stock en alguna de esas tallas (en los colores elegidos, si los hay)
 */
export function filtrarProductos(lista, { texto = '', tallas = [], colores = [] }) {
  const busqueda = normalizar(texto);

  return lista.filter((producto) => {
    if (busqueda && !normalizar(producto.nombre).includes(busqueda)) {
      return false;
    }

    const coloresProducto = coloresDe(producto);
    if (colores.length > 0 && !colores.some((c) => coloresProducto.includes(c))) {
      return false;
    }

    if (tallas.length > 0) {
      const hayTalla = variantesDe(producto).some(
        (v) =>
          v.stock > 0 &&
          tallas.includes(v.talla) &&
          (colores.length === 0 || colores.includes(v.color))
      );
      if (!hayTalla) return false;
    }

    return true;
  });
}

/** Devuelve una copia ordenada (no modifica el arreglo original) */
export function ordenarProductos(lista, orden) {
  const copia = [...lista];
  if (orden === 'precio-asc') copia.sort((a, b) => a.precio - b.precio);
  else if (orden === 'precio-desc') copia.sort((a, b) => b.precio - a.precio);
  else copia.sort((a, b) => (a.destacado ?? 99) - (b.destacado ?? 99));
  return copia;
}
