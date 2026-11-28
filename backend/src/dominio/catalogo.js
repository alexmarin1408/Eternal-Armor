// Reglas y constantes del negocio compartidas por servicios y repositorios.

export const TALLAS = ['S', 'M', 'L', 'XL'];
export const COLORES = ['negro', 'blanco', 'gris'];
export const CORTES = ['regular', 'oversize'];
export const ESTAMPADOS = ['liso', 'escudo', 'monograma', 'palabra', 'calle', 'franjas', 'luna', 'concreto'];

export const PRECIO_MINIMO = 10000; // COP
export const PRECIO_MAXIMO = 1000000;
export const STOCK_MAXIMO = 9999;

export const ENVIO_GRATIS_DESDE = 200000;
export const COSTO_ENVIO = 12000;

export function calcularEnvio(subtotal) {
  if (subtotal === 0 || subtotal >= ENVIO_GRATIS_DESDE) return 0;
  return COSTO_ENVIO;
}

/** "Medianoche Oversize" → "medianoche-oversize" */
export function crearSlug(texto) {
  return String(texto)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

/** Número legible del pedido a partir de su id y fecha: EA-20261128-000042 */
export function formatearNumeroPedido(id, fecha = new Date()) {
  const dia = fecha.toISOString().slice(0, 10).replaceAll('-', '');
  return `EA-${dia}-${String(id).padStart(6, '0')}`;
}
