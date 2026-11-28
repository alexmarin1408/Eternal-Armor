// Lee la configuración desde variables de entorno.
// En local se cargan desde api/.env (que NO se sube a GitHub); en producción las define el proveedor.

export function leerConfig(entorno = process.env) {
  return {
    puerto: Number(entorno.PORT) || 3000,
    // Lista separada por comas: http://localhost:5173,https://mi-tienda.vercel.app
    origenesPermitidos: (entorno.CORS_ORIGINS ?? 'http://localhost:5173')
      .split(',')
      .map((origen) => origen.trim())
      .filter(Boolean),
    // Etapa 4: token temporal de administración. En la etapa 5 se reemplaza por Supabase Auth.
    tokenAdmin: entorno.API_ADMIN_TOKEN ?? '',
  };
}
