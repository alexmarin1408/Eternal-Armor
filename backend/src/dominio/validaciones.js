// Validaciones del servidor. El navegador también valida, pero esa validación se puede saltar:
// la del servidor es la que protege los datos.
import {
  TALLAS, COLORES, CORTES, ESTAMPADOS, PRECIO_MINIMO, PRECIO_MAXIMO, STOCK_MAXIMO, crearSlug,
  TIPOS_DOCUMENTO, METODOS_PAGO, DEPARTAMENTOS, VISTAS, TIPOS_IMAGEN, IMAGEN_MAXIMA_BYTES,
} from './catalogo.js';
import { errores } from './errores.js';

const esEnteroEntre = (valor, min, max) => Number.isInteger(valor) && valor >= min && valor <= max;
const texto = (valor) => (typeof valor === 'string' ? valor.trim() : '');

/* ---------- Pedido ---------- */

// Formato del número según el tipo de documento (sin puntos, espacios ni guiones)
const FORMATO_DOCUMENTO = {
  CC: /^\d{5,10}$/,
  CE: /^[A-Z0-9]{6,12}$/,
  PP: /^[A-Z0-9]{5,15}$/,
  NIT: /^\d{9,10}$/,
};

/** Datos del checkout: identificación, envío y método de pago */
export function validarCliente(datos = {}) {
  const detalles = {};
  const nombre = texto(datos.nombre);
  const apellido = texto(datos.apellido);
  const email = texto(datos.email).toLowerCase();
  const telefono = texto(datos.telefono).replace(/\D/g, '');
  const tipoDocumento = texto(datos.tipoDocumento);
  const documento = texto(datos.documento).toUpperCase().replace(/[\s.-]/g, '');
  const departamento = texto(datos.departamento);
  const ciudad = texto(datos.ciudad);
  const barrio = texto(datos.barrio);
  const direccion = texto(datos.direccion);
  const infoAdicional = texto(datos.infoAdicional);
  const metodoPago = texto(datos.metodoPago);

  if (nombre.length < 2 || nombre.length > 80) detalles.nombre = 'Escribe tu nombre (2 a 80 caracteres).';
  if (apellido.length < 2 || apellido.length > 80) detalles.apellido = 'Escribe tus apellidos (2 a 80 caracteres).';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 120) detalles.email = 'El correo no tiene un formato válido.';
  if (!/^3\d{9}$/.test(telefono)) detalles.telefono = 'Usa un celular colombiano de 10 dígitos que empiece por 3.';
  if (!TIPOS_DOCUMENTO.includes(tipoDocumento)) detalles.tipoDocumento = 'Elige el tipo de documento.';
  else if (!FORMATO_DOCUMENTO[tipoDocumento].test(documento)) detalles.documento = 'Revisa el número de documento.';
  if (!DEPARTAMENTOS.includes(departamento)) detalles.departamento = 'Elige el departamento.';
  if (ciudad.length < 3 || ciudad.length > 60) detalles.ciudad = 'Escribe la ciudad o el municipio.';
  if (barrio.length < 3 || barrio.length > 80) detalles.barrio = 'Escribe el barrio.';
  if (direccion.length < 8 || direccion.length > 160) detalles.direccion = 'La dirección parece incompleta.';
  if (infoAdicional.length > 160) detalles.infoAdicional = 'Máximo 160 caracteres.';
  if (!METODOS_PAGO.includes(metodoPago)) detalles.metodoPago = 'Elige un método de pago.';

  if (Object.keys(detalles).length > 0) throw errores.validacion(detalles);
  return {
    nombre, apellido, email, telefono, tipoDocumento, documento,
    departamento, ciudad, barrio, direccion, infoAdicional, metodoPago,
  };
}

/** Une artículos repetidos y valida cantidades: [{ varianteId, cantidad }] */
export function validarArticulos(items) {
  if (!Array.isArray(items) || items.length === 0) {
    throw errores.validacion({ items: 'El pedido no tiene artículos.' });
  }
  if (items.length > 30) throw errores.validacion({ items: 'Demasiados artículos en un solo pedido.' });

  const porVariante = new Map();
  for (const item of items) {
    const varianteId = typeof item?.varianteId === 'number' ? String(item.varianteId) : texto(item?.varianteId);
    if (!varianteId || !esEnteroEntre(item?.cantidad, 1, 99)) {
      throw errores.validacion({ items: 'Cada artículo necesita varianteId y una cantidad entre 1 y 99.' });
    }
    porVariante.set(varianteId, (porVariante.get(varianteId) ?? 0) + item.cantidad);
  }
  return [...porVariante].map(([varianteId, cantidad]) => ({ varianteId, cantidad }));
}

/* ---------- Producto (administración) ---------- */

/**
 * Valida y normaliza un producto completo (crear o reemplazar con PUT).
 * Devuelve el objeto limpio listo para el repositorio.
 */
export function validarProducto(datos = {}) {
  const detalles = {};
  const nombre = texto(datos.nombre);
  const slug = crearSlug(texto(datos.slug) || nombre);
  const descripcion = texto(datos.descripcion);
  const corte = datos.corte ?? 'regular';
  const estampado = datos.estampado ?? 'liso';

  if (nombre.length < 3 || nombre.length > 80) detalles.nombre = 'El nombre debe tener entre 3 y 80 caracteres.';
  if (!slug) detalles.slug = 'No se pudo generar el identificador (slug).';
  if (descripcion.length > 500) detalles.descripcion = 'La descripción admite máximo 500 caracteres.';
  if (!esEnteroEntre(datos.precio, PRECIO_MINIMO, PRECIO_MAXIMO)) {
    detalles.precio = `El precio debe ser un entero en pesos entre ${PRECIO_MINIMO} y ${PRECIO_MAXIMO}.`;
  }
  if (!CORTES.includes(corte)) detalles.corte = `El corte debe ser: ${CORTES.join(' o ')}.`;
  if (!ESTAMPADOS.includes(estampado)) detalles.estampado = 'Estampado no reconocido.';
  if (datos.destacado != null && !esEnteroEntre(datos.destacado, 1, 99)) detalles.destacado = 'El orden destacado va de 1 a 99.';

  const variantes = [];
  const vistas = new Set();
  if (!Array.isArray(datos.variantes) || datos.variantes.length === 0) {
    detalles.variantes = 'Agrega al menos una variante (talla + color).';
  } else {
    for (const variante of datos.variantes) {
      const clave = `${variante?.color}-${variante?.talla}`;
      if (!COLORES.includes(variante?.color) || !TALLAS.includes(variante?.talla)) {
        detalles.variantes = `Color o talla no válidos en la variante ${clave}.`;
        break;
      }
      if (!esEnteroEntre(variante.stock, 0, STOCK_MAXIMO)) {
        detalles.variantes = `El stock de ${clave} debe ser un entero entre 0 y ${STOCK_MAXIMO}.`;
        break;
      }
      if (vistas.has(clave)) {
        detalles.variantes = `La variante ${clave} está repetida.`;
        break;
      }
      vistas.add(clave);
      variantes.push({ color: variante.color, talla: variante.talla, stock: variante.stock });
    }
  }

  if (Object.keys(detalles).length > 0) throw errores.validacion(detalles);

  return {
    nombre,
    slug,
    descripcion,
    precio: datos.precio,
    corte,
    estampado,
    nuevo: Boolean(datos.nuevo),
    destacado: datos.destacado ?? null,
    activo: datos.activo ?? true,
    variantes,
  };
}

export function validarStock(stock) {
  if (!esEnteroEntre(stock, 0, STOCK_MAXIMO)) {
    throw errores.validacion({ stock: `El stock debe ser un entero entre 0 y ${STOCK_MAXIMO}.` });
  }
  return stock;
}

/* ---------- Fotos ---------- */

// Primeros bytes de cada formato: así no basta con cambiar la extensión de un archivo cualquiera
const FIRMAS = {
  'image/jpeg': (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  'image/png': (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
  'image/webp': (b) => b.subarray(0, 4).toString('latin1') === 'RIFF' && b.subarray(8, 12).toString('latin1') === 'WEBP',
};

/** Color, vista y archivo de una foto. contenido es un Buffer con la imagen. */
export function validarFoto({ color, vista, tipo, contenido }) {
  const detalles = {};
  if (!COLORES.includes(color)) detalles.color = `El color debe ser: ${COLORES.join(', ')}.`;
  if (!VISTAS.includes(vista)) detalles.vista = 'La vista debe ser frente o espalda.';
  if (!TIPOS_IMAGEN[tipo]) detalles.archivo = 'Sube una imagen JPG, PNG o WebP.';
  else if (!Buffer.isBuffer(contenido) || contenido.length === 0) detalles.archivo = 'El archivo está vacío.';
  else if (contenido.length > IMAGEN_MAXIMA_BYTES) detalles.archivo = 'La imagen supera los 4 MB.';
  else if (!FIRMAS[tipo](contenido)) detalles.archivo = 'El archivo no es una imagen válida.';
  if (Object.keys(detalles).length > 0) throw errores.validacion(detalles);
  return { color, vista, tipo, extension: TIPOS_IMAGEN[tipo], contenido };
}

export function validarColorVista(color, vista) {
  if (!COLORES.includes(color) || !VISTAS.includes(vista)) {
    throw errores.validacion({ foto: 'Color o vista no válidos.' });
  }
}
