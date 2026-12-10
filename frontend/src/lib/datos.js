// Constantes del catálogo que usa la interfaz.
// Desde la etapa 4 los productos llegan desde la API REST (ver api.js).

export const TALLAS = ['S', 'M', 'L', 'XL'];

export const COLORES = {
  negro: 'Negro',
  blanco: 'Blanco',
  gris: 'Gris',
};

// Checkout
export const TIPOS_DOCUMENTO = {
  CC: 'Cédula de ciudadanía',
  CE: 'Cédula de extranjería',
  PP: 'Pasaporte',
  NIT: 'NIT',
};

export const METODOS_PAGO = {
  tarjeta: { nombre: 'Tarjeta de crédito o débito', detalle: 'Visa, Mastercard, American Express y Diners.' },
  pse: { nombre: 'PSE', detalle: 'Débito desde tu cuenta de ahorros o corriente.' },
  contraentrega: { nombre: 'Pago contra entrega', detalle: 'Pagas en efectivo cuando recibes el pedido.' },
};

export const DEPARTAMENTOS = [
  'Amazonas', 'Antioquia', 'Arauca', 'Atlántico', 'Bogotá D.C.', 'Bolívar', 'Boyacá', 'Caldas', 'Caquetá',
  'Casanare', 'Cauca', 'Cesar', 'Chocó', 'Córdoba', 'Cundinamarca', 'Guainía', 'Guaviare', 'Huila',
  'La Guajira', 'Magdalena', 'Meta', 'Nariño', 'Norte de Santander', 'Putumayo', 'Quindío', 'Risaralda',
  'San Andrés y Providencia', 'Santander', 'Sucre', 'Tolima', 'Valle del Cauca', 'Vaupés', 'Vichada',
];
