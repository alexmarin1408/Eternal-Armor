// Datos de demostración del catálogo (8 camisetas).
// Se usan para el repositorio en memoria (etapa 4) y para generar el script SQL de semilla (etapa 5).
// Precios en pesos colombianos enteros. stock: { color: { talla: unidades } }.
import { TALLAS } from '../dominio/catalogo.js';

// stock: { color: { talla: unidades } } → cada combinación talla + color es una variante
export const semillaProductos = [
  {
    slug: 'armadura-basica',
    nombre: 'Armadura Básica',
    precio: 69900,
    corte: 'regular',
    estampado: 'liso',
    destacado: 4,
    descripcion: 'La base de todo outfit urbano: camiseta lisa de corte regular en algodón peinado de 220 g, cuello en rib reforzado y costuras dobles.',
    stock: {
      negro: { S: 6, M: 10, L: 8, XL: 4 },
      blanco: { S: 5, M: 7, L: 0, XL: 3 },
      gris: { S: 0, M: 4, L: 5, XL: 2 },
    },
  },
  {
    slug: 'escudo',
    nombre: 'Escudo',
    precio: 74900,
    corte: 'regular',
    estampado: 'escudo',
    nuevo: true,
    destacado: 1,
    descripcion: 'Escudo con el monograma EA estampado en serigrafía sobre el pecho y la marca en la espalda. Corte regular, algodón de 220 g.',
    stock: {
      blanco: { S: 4, M: 6, L: 5, XL: 0 },
      negro: { S: 3, M: 5, L: 2, XL: 1 },
    },
  },
  {
    slug: 'monograma',
    nombre: 'Monograma',
    precio: 79900,
    corte: 'regular',
    estampado: 'monograma',
    destacado: 2,
    descripcion: 'Monograma EA discreto en el pecho y en gran formato en la espalda. Una pieza para quienes prefieren la marca sin gritarla.',
    stock: {
      gris: { S: 0, M: 2, L: 1, XL: 0 },
      blanco: { S: 0, M: 1, L: 0, XL: 0 },
    },
  },
  {
    slug: 'medianoche-oversize',
    nombre: 'Medianoche Oversize',
    precio: 89900,
    corte: 'oversize',
    estampado: 'palabra',
    destacado: 3,
    descripcion: 'Corte oversize con hombro caído y la frase ETERNAL ARMOR al frente. Pensada para usar holgada.',
    stock: {
      negro: { S: 0, M: 6, L: 7, XL: 5 },
    },
  },
  {
    slug: 'calle-10',
    nombre: 'Calle 10',
    precio: 72900,
    corte: 'oversize',
    estampado: 'calle',
    descripcion: 'Homenaje a la calle más movida de la ciudad. Estampado en recuadro y corte oversize.',
    stock: {
      blanco: { S: 3, M: 4, L: 6, XL: 0 },
      gris: { S: 2, M: 3, L: 0, XL: 0 },
    },
  },
  {
    slug: 'hierro',
    nombre: 'Hierro',
    precio: 84900,
    corte: 'regular',
    estampado: 'franjas',
    descripcion: 'Tres franjas horizontales sobre la parte baja del torso. Corte regular con caída firme.',
    stock: {
      gris: { S: 5, M: 5, L: 4, XL: 3 },
      blanco: { S: 2, M: 3, L: 3, XL: 0 },
    },
  },
  {
    slug: 'guardia-nocturna',
    nombre: 'Guardia Nocturna',
    precio: 94900,
    corte: 'regular',
    estampado: 'luna',
    descripcion: 'Luna creciente y la leyenda GUARDIA NOCTURNA. Edición limitada que ya se agotó.',
    stock: {
      negro: { S: 0, M: 0, L: 0, XL: 0 },
    },
  },
  {
    slug: 'concreto',
    nombre: 'Concreto',
    precio: 77900,
    corte: 'oversize',
    estampado: 'concreto',
    descripcion: 'Cuadrícula ajedrezada inspirada en las fachadas de la ciudad. Corte oversize.',
    stock: {
      gris: { S: 0, M: 0, L: 4, XL: 6 },
      negro: { S: 0, M: 3, L: 5, XL: 2 },
    },
  },
];

/**
 * Convierte la semilla al formato que expone la API:
 * cada combinación color + talla es una variante con id propio.
 */
export function productosDemo() {
  return semillaProductos.map((semilla, indice) => {
    const { stock, ...producto } = semilla;
    const variantes = [];
    for (const color of Object.keys(stock)) {
      for (const talla of TALLAS) {
        variantes.push({ id: `${semilla.slug}-${color}-${talla}`, color, talla, stock: stock[color][talla] ?? 0 });
      }
    }
    return {
      id: indice + 1,
      nuevo: false,
      destacado: null,
      activo: true,
      ...producto,
      variantes,
    };
  });
}
