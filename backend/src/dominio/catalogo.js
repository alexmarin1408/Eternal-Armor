// Reglas y constantes del negocio compartidas por servicios y repositorios.

export const TALLAS = ['S', 'M', 'L', 'XL'];
export const COLORES = ['negro', 'blanco', 'gris'];
export const CORTES = ['regular', 'oversize'];
export const ESTAMPADOS = ['liso', 'escudo', 'monograma', 'palabra', 'calle', 'franjas', 'luna', 'concreto'];

export const PRECIO_MINIMO = 10000; // COP
export const PRECIO_MAXIMO = 1000000;
export const STOCK_MAXIMO = 9999;

export const VISTAS = ['frente', 'espalda'];

// Checkout
export const TIPOS_DOCUMENTO = ['CC', 'CE', 'PP', 'NIT'];
export const METODOS_PAGO = ['tarjeta', 'pse', 'contraentrega'];
export const DEPARTAMENTOS = [
  'Amazonas', 'Antioquia', 'Arauca', 'Atlántico', 'Bogotá D.C.', 'Bolívar', 'Boyacá', 'Caldas', 'Caquetá',
  'Casanare', 'Cauca', 'Cesar', 'Chocó', 'Córdoba', 'Cundinamarca', 'Guainía', 'Guaviare', 'Huila',
  'La Guajira', 'Magdalena', 'Meta', 'Nariño', 'Norte de Santander', 'Putumayo', 'Quindío', 'Risaralda',
  'San Andrés y Providencia', 'Santander', 'Sucre', 'Tolima', 'Valle del Cauca', 'Vaupés', 'Vichada',
];

// Fotos: formatos aceptados y tamaño máximo (Vercel admite cuerpos de hasta 4,5 MB)
export const TIPOS_IMAGEN = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png' };
export const IMAGEN_MAXIMA_BYTES = 4 * 1024 * 1024;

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
