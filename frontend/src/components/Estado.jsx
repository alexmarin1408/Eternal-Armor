/**
 * Mensaje de estado reutilizable (carga, error, vacío, confirmación).
 * Props: tipo ('carga' | 'error' | 'info'), titulo y children (texto o botones).
 */
export default function Estado({ tipo = 'info', titulo, children }) {
  // Los lectores de pantalla anuncian "status" con cortesía y "alert" de inmediato
  const rol = tipo === 'error' ? 'alert' : tipo === 'carga' ? 'status' : undefined;

  return (
    <div className="estado" role={rol}>
      <h2>{titulo}</h2>
      {children}
    </div>
  );
}
