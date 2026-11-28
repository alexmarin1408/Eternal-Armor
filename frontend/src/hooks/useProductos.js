import { useCallback, useEffect, useState } from 'react';
import { obtenerProductos } from '../lib/api.js';

/** Carga el catálogo y expone los estados de carga y error */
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
      setError('No pudimos cargar el catálogo.');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  return { productos, cargando, error, recargar: cargar };
}
