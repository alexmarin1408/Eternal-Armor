import { useCallback, useEffect, useState } from 'react';
import { obtenerProductos } from '../lib/api.js';

/** Carga el catálogo desde la API (GET /productos) y expone los estados de carga y error */
export function useProductos() {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      setProductos(await obtenerProductos());
    } catch (e) {
      console.error(e);
      setError(e.message); // mensaje del cliente de la API (red, tiempo agotado o error del servidor)
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  return { productos, cargando, error, recargar: cargar };
}
