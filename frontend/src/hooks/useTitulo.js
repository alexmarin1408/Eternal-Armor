import { useEffect } from 'react';

/** Cambia el título de la pestaña según la página */
export function useTitulo(titulo) {
  useEffect(() => {
    document.title = titulo ? `${titulo} | Eternal Armor` : 'Eternal Armor | Camisetas urbanas';
  }, [titulo]);
}
