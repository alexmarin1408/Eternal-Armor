import { useEffect, useState } from 'react';
import {
  CLAVE_CARRITO,
  agregarArticulo,
  cambiarCantidad,
  eliminarArticulo,
  leerCarritoGuardado,
  guardarCarrito,
} from '../lib/carrito.js';

/** Estado del carrito sincronizado con localStorage */
export function useCarrito() {
  // Inicialización perezosa: localStorage se lee una sola vez al montar
  const [articulos, setArticulos] = useState(leerCarritoGuardado);

  // Cada vez que cambia el estado se guarda
  useEffect(() => {
    guardarCarrito(articulos);
  }, [articulos]);

  // Si otra pestaña cambia el carrito, este estado se actualiza
  useEffect(() => {
    function alCambiarAlmacenamiento(evento) {
      if (evento.key === CLAVE_CARRITO) setArticulos(leerCarritoGuardado());
    }
    window.addEventListener('storage', alCambiarAlmacenamiento);
    return () => window.removeEventListener('storage', alCambiarAlmacenamiento);
  }, []);

  return {
    articulos,
    agregar: (articulo, cantidad) => setArticulos((actual) => agregarArticulo(actual, articulo, cantidad)),
    cambiar: (id, cantidad) => setArticulos((actual) => cambiarCantidad(actual, id, cantidad)),
    eliminar: (id) => setArticulos((actual) => eliminarArticulo(actual, id)),
    vaciar: () => setArticulos([]),
  };
}
