// Acceso a datos del catálogo.
// Etapa 3: simula una petición asíncrona sobre los datos locales.
// Etapa 4: estas mismas funciones harán fetch a la API REST, sin cambiar los componentes.
import { productos } from './datos.js';

const RETARDO_MS = 600;

function esperar(ms) {
  return new Promise((resolver) => setTimeout(resolver, ms));
}

function debeSimularError() {
  return new URLSearchParams(window.location.search).has('simularError');
}

export async function obtenerProductos() {
  await esperar(RETARDO_MS);
  if (debeSimularError()) throw new Error('Error simulado de red');
  return productos;
}

/** Devuelve el producto o null si no existe */
export async function obtenerProducto(slug) {
  await esperar(RETARDO_MS / 2);
  if (debeSimularError()) throw new Error('Error simulado de red');
  return productos.find((p) => p.slug === slug) ?? null;
}
