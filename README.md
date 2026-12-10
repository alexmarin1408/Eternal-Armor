# Eternal Armor

Tienda en línea de camisetas urbanas. Es el proyecto integrador del curso Desarrollo Web y Aplicaciones con JavaScript Full Stack de ESUMER.

- Tienda: https://eternal-armor.vercel.app
- API: https://eternal-armor-api.vercel.app/api/productos

El proyecto es académico: los pedidos quedan guardados, pero no se cobra nada.

## Qué se puede hacer

En la tienda:

- Ver el catálogo, buscar por nombre, filtrar por talla y color y ordenar por precio.
- Entrar a una camiseta y elegir color, talla y cantidad según lo que haya en stock.
- Agregar productos a la bolsa de compras, que se abre como panel lateral.
- Comprar en tres pasos: identificación, envío y pago. No hay pasarela de pagos, así que no se cobra nada ni se piden datos de tarjeta.
- Usar la burbuja de ayuda (abajo a la derecha): consultar el estado de un pedido, leer envíos y devoluciones, preguntas frecuentes e ir a WhatsApp (el número es de ejemplo). Los textos se cambian en `frontend/src/lib/ayuda.js`.

En `/admin`, con usuario y contraseña:

- Crear, editar, desactivar y eliminar camisetas.
- Cambiar precios y stock.
- Subir fotos reales de cada color (frente y espalda). Si un color no tiene foto, se ve el dibujo.
- Ver los últimos pedidos.

## Tecnologías

- Frontend: React, Vite y React Router
- API: Node.js y Express
- Base de datos e inicio de sesión: Supabase (PostgreSQL)
- Publicación: Vercel

## Cómo está organizado

```
frontend/   la tienda en React
api/        rutas de la API con Express
backend/    reglas de los productos y pedidos, y conexión con Supabase
```

Cuando alguien hace un pedido:

1. React envía los productos, los datos del cliente y el método de pago a la API.
2. La API valida los datos y revisa el stock.
3. El total se calcula en el servidor, con los precios de la base de datos.
4. Supabase guarda el pedido y descuenta el stock.

## Base de datos

| Tabla | Qué guarda |
|---|---|
| `products` | Las camisetas |
| `product_variants` | El stock de cada talla y color |
| `orders` | Los pedidos, los datos del cliente, la dirección y el método de pago |
| `order_items` | Los productos de cada pedido |
| `product_images` | La foto de cada camiseta por color y vista; el archivo se guarda en Supabase Storage |

## Endpoints de la API

URL base: `https://eternal-armor-api.vercel.app/api` (en local, `http://localhost:3000/api`). Respuestas correctas: `{ "datos": ... }`. Errores: `{ "error": { "codigo", "mensaje", "detalles?" } }`.

| Método | Ruta | Acceso | Descripción | Respuestas |
|---|---|---|---|---|
| GET | `/salud` | Público | Estado del servidor | 200 |
| GET | `/productos` | Público | Camisetas activas con variantes | 200 |
| GET | `/productos/:slug` | Público | Una camiseta activa | 200, 404 |
| POST | `/pedidos` | Público | Crea un pedido; el servidor calcula el total y descuenta stock | 201, 409, 422 |
| POST | `/pedidos/consulta` | Público | Estado de un pedido. Pide `{ numero, email }` y solo responde si los dos coinciden; no devuelve datos personales | 200, 404, 422 |
| GET | `/admin/productos` | Admin | Todas las camisetas, incluidas las retiradas | 200, 401, 403 |
| GET | `/admin/productos/:id` | Admin | Una camiseta por id | 200, 404 |
| POST | `/admin/productos` | Admin | Crea una camiseta con sus variantes | 201, 409, 422 |
| PUT | `/admin/productos/:id` | Admin | Reemplaza datos y variantes | 200, 404, 409, 422 |
| PATCH | `/admin/productos/:id` | Admin | Cambia `precio` y/o `activo` | 200, 404, 422 |
| PATCH | `/admin/productos/:id/variantes/:varianteId` | Admin | Cambia el `stock` de una variante | 200, 404, 422 |
| DELETE | `/admin/productos/:id` | Admin | Elimina; si tiene pedidos, la **desactiva** | 200, 404 |
| PUT | `/admin/productos/:id/fotos/:color/:vista` | Admin | Sube o reemplaza una foto. El cuerpo es la imagen (JPG, PNG o WebP, máximo 4 MB) | 200, 404, 413, 422 |
| DELETE | `/admin/productos/:id/fotos/:color/:vista` | Admin | Quita la foto; vuelve a verse el dibujo | 200, 404 |
| GET | `/admin/pedidos` | Admin | Últimos 100 pedidos | 200 |

**Admin** = cabecera `Authorization: Bearer <access_token de Supabase Auth>` de un usuario con `app_metadata.role = "admin"`.
Sin token o con token vencido: 401. Usuario sin ese rol: 403. Supabase sin configurar: 503.
Otros códigos: 400 (JSON mal formado), 404 (ruta inexistente), 500 (error interno sin detalles para el cliente).

## Cómo ejecutarlo

Se necesita Node.js 20.19 o superior y un proyecto en Supabase.

1. Clonar el repositorio:

```bash
git clone https://github.com/alexmarin1408/Eternal-Armor.git
cd Eternal-Armor
```

2. En el SQL Editor de Supabase, ejecutar en orden los cuatro archivos de `backend/supabase/migrations/` y después `backend/supabase/seed.sql`.

3. Para entrar a `/admin`, crear un usuario en Authentication → Users y darle el rol de administrador:

```sql
update auth.users set raw_app_meta_data = raw_app_meta_data || '{"role":"admin"}'
where email = 'tu-correo@ejemplo.com';
```

4. Iniciar la API. Antes de `npm run dev` hay que poner en `api/.env` los datos de Supabase:

```bash
cd backend && npm install
cd ../api && npm install
cp .env.example .env
npm run dev
```

5. En otra terminal, desde la carpeta del proyecto, iniciar la tienda. También hay que completar `frontend/.env`:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

La tienda abre en http://localhost:5173.

Para correr las pruebas se usa `npm test` dentro de `backend/`, `api/` o `frontend/`.

## Etapas del proyecto

Cada etapa tiene una etiqueta en Git, así que se puede ver cómo estaba el proyecto en ese momento (por ejemplo, `git checkout etapa-2`).

| Etiqueta | Avance |
|---|---|
| `etapa-1` | Páginas con HTML y CSS |
| `etapa-2` | Filtros y carrito con JavaScript |
| `etapa-3` | Paso del proyecto a React |
| `etapa-4` | API con Express y consumo con `fetch` |
| `etapa-5` | Base de datos en Supabase y panel de administración |
| `etapa-6` | Publicación en Vercel |

## Autor

Alexander Marín Muñoz
