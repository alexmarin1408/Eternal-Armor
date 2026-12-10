// Validación del checkout, paso por paso. Cada función devuelve un objeto { campo: 'mensaje de error' }.
// El servidor repite estas validaciones, porque las del navegador se pueden saltar.
import { TIPOS_DOCUMENTO, METODOS_PAGO, DEPARTAMENTOS } from './datos.js';

// Formato del número según el tipo de documento (sin puntos, espacios ni guiones)
const FORMATO_DOCUMENTO = {
  CC: /^\d{5,10}$/,
  CE: /^[A-Z0-9]{6,12}$/,
  PP: /^[A-Z0-9]{5,15}$/,
  NIT: /^\d{9,10}$/,
};

export function limpiarDocumento(valor) {
  return String(valor ?? '').toUpperCase().replace(/[\s.-]/g, '');
}

const largo = (minimo, maximo, mensaje) => (valor) =>
  valor.length < minimo || valor.length > maximo ? mensaje : '';

/** Paso 1: identificación */
const reglasIdentificacion = {
  email: (valor) => {
    if (!valor) return 'Escribe tu correo electrónico.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(valor)) return 'El correo no tiene un formato válido.';
    return '';
  },
  nombre: largo(2, 80, 'Escribe tu nombre.'),
  apellido: largo(2, 80, 'Escribe tus apellidos.'),
  telefono: (valor) => {
    const digitos = valor.replace(/\D/g, '');
    if (!digitos) return 'Escribe un celular de contacto.';
    if (!/^3\d{9}$/.test(digitos)) return 'Usa un celular colombiano de 10 dígitos que empiece por 3.';
    return '';
  },
  tipoDocumento: (valor) => (TIPOS_DOCUMENTO[valor] ? '' : 'Elige el tipo de documento.'),
  documento: (valor, datos) => {
    if (!valor) return 'Escribe el número de documento.';
    const formato = FORMATO_DOCUMENTO[datos.tipoDocumento];
    if (formato && !formato.test(limpiarDocumento(valor))) return 'Revisa el número de documento.';
    return '';
  },
};

/** Paso 2: envío */
const reglasEnvio = {
  departamento: (valor) => (DEPARTAMENTOS.includes(valor) ? '' : 'Elige el departamento.'),
  ciudad: largo(3, 60, 'Escribe la ciudad o el municipio.'),
  barrio: largo(3, 80, 'Escribe el barrio.'),
  direccion: (valor) => {
    if (!valor) return 'Escribe la dirección de entrega.';
    if (valor.length < 8) return 'La dirección parece incompleta.';
    return '';
  },
  infoAdicional: (valor) => (valor.length > 160 ? 'Máximo 160 caracteres.' : ''),
};

/** Paso 3: pago */
const reglasPago = {
  metodoPago: (valor) => (METODOS_PAGO[valor] ? '' : 'Elige un método de pago.'),
};

function aplicar(reglas, datos) {
  const errores = {};
  for (const campo in reglas) {
    const valor = String(datos[campo] ?? '').trim();
    const mensaje = reglas[campo](valor, datos);
    if (mensaje) errores[campo] = mensaje;
  }
  return errores;
}

export const validarIdentificacion = (datos) => aplicar(reglasIdentificacion, datos);
export const validarEnvio = (datos) => aplicar(reglasEnvio, datos);
export const validarPago = (datos) => aplicar(reglasPago, datos);

/** Todo el pedido (los tres pasos) */
export function validarPedido(datos) {
  return { ...validarIdentificacion(datos), ...validarEnvio(datos), ...validarPago(datos) };
}
