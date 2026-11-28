// Validación del formulario de pedido. Devuelve un objeto { campo: 'mensaje de error' }.
// Se reutilizará en React (etapa 3) y la misma regla se repetirá en el servidor (etapa 4–5),
// porque la validación del navegador se puede saltar.

const reglas = {
  nombre: (valor) => {
    if (!valor) return 'Escribe tu nombre completo.';
    if (valor.length < 3) return 'El nombre debe tener al menos 3 caracteres.';
    return '';
  },
  email: (valor) => {
    if (!valor) return 'Escribe tu correo electrónico.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(valor)) return 'El correo no tiene un formato válido.';
    return '';
  },
  telefono: (valor) => {
    const digitos = valor.replace(/\D/g, '');
    if (!digitos) return 'Escribe un celular de contacto.';
    if (!/^3\d{9}$/.test(digitos)) return 'Usa un celular colombiano de 10 dígitos que empiece por 3.';
    return '';
  },
  ciudad: (valor) => (valor ? '' : 'Selecciona la ciudad de entrega.'),
  direccion: (valor) => {
    if (!valor) return 'Escribe la dirección de entrega.';
    if (valor.length < 8) return 'La dirección parece incompleta.';
    return '';
  },
};

export function validarPedido(datos) {
  const errores = {};
  for (const campo in reglas) {
    const valor = String(datos[campo] ?? '').trim();
    const mensaje = reglas[campo](valor);
    if (mensaje) errores[campo] = mensaje;
  }
  return errores;
}
