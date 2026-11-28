# Eternal Armor — tienda de camisetas urbanas

Proyecto integrador del curso **Desarrollo Web y Aplicaciones con JavaScript Full Stack (ESUMER)**.
Tienda online en español con precios en pesos colombianos (COP). Se construye por etapas sobre la
misma aplicación: cada etapa amplía la anterior y deja un avance comprobable en el historial de Git.

> Versión académica: el pedido es de demostración y **no se realizan cobros reales**.

## Estado del proyecto

| Etapa | Descripción | Estado |
|---|---|---|
| 1 | Catálogo estático: HTML5 semántico, CSS, diseño adaptable y logo | ✅ Completada (tag `etapa-1`) |
| 2 | Interacciones, filtros y carrito con JavaScript | ✅ Completada (tag `etapa-2`) |
| 3 | Migración a React + Vite | ✅ Completada (tag `etapa-3`) |
| 4 | Catálogo React consumiendo la API REST (Express) con `fetch` | ✅ Completada (tag `etapa-4`) |
| 5 | Servicios conectados a Supabase: CRUD persistente y pedidos | ⏳ Pendiente |
| 6 | Entrega: repositorio en GitHub y frontend publicado | ⏳ Pendiente |

**Publicaciones:** aún no hay repositorio remoto ni URL pública del frontend.

## Arquitectura

```
React (frontend/)  ──fetch JSON──▶  API REST Express (api/)  ──▶  Servicios (backend/)  ──▶  Repositorio
                                     rutas · validación ·          reglas de negocio          memoria (etapa 4)
                                     controladores · errores                                  Supabase (etapa 5)
```

| Carpeta | Responsabilidad | Tecnología |
|---|---|---|
| `frontend/` | Interfaz, estado del carrito, consumo de la API | React 19 + Vite + React Router |
| `api/` | HTTP: rutas REST, CORS, validación de la solicitud, autenticación, manejo de errores | Node.js + Express 5 |
| `backend/` | Reglas de negocio, validaciones del servidor, repositorios y datos de demostración | JavaScript (módulo local `@eternal-armor/backend`) |

La API importa el backend como dependencia local (`"@eternal-armor/backend": "file:../backend"`) y ambos
corren en el mismo proceso. Los servicios reciben el repositorio por parámetro: hoy se usa uno **en memoria**
(los cambios se pierden al reiniciar) y en la etapa 5 se cambia por uno de **Supabase** sin tocar la API.

## Estructura

```
api/
├── .env.example               Variables de ejemplo (copiar como .env)
├── src/
│   ├── server.js              Arranque: lee .env, crea el backend y escucha el puerto
│   ├── app.js                 crearApp(): CORS, JSON, rutas y manejo de errores
│   ├── config.js              Lectura de variables de entorno
│   ├── rutas/index.js         Rutas públicas y de administración
│   ├── controladores/         HTTP ↔ servicios (productos, pedidos)
│   └── middlewares/           autenticacion.js · validar.js · errores.js
└── test/api.test.js           Pruebas HTTP (node:test + fetch)

backend/
├── src/
│   ├── index.js               crearBackend() y exportaciones públicas
│   ├── dominio/               Constantes, ErrorAplicacion y validaciones del servidor
│   ├── servicios/             productos.servicio.js · pedidos.servicio.js
│   ├── repositorios/memoria/  Repositorio en memoria (etapa 4)
│   └── datos/productos-demo.js  8 camisetas de demostración
└── test/servicios.test.js     Pruebas de reglas de negocio

frontend/
├── .env.example               VITE_API_URL
├── public/                    Favicon, logo e imágenes (36 SVG: 30 de producto + 6 genéricas)
├── scripts/                   generar-imagenes.mjs · probar-utilidades.mjs
└── src/
    ├── App.jsx, main.jsx
    ├── components/            Encabezado, Pie, TarjetaProducto, Filtros, SelectorOpciones,
    │                          Estado, ControlCantidad, LineaCarrito, FormularioPedido
    ├── pages/                 Inicio, Catalogo, Detalle, Carrito, NoEncontrada
    ├── hooks/                 useCarrito, useProductos, useTitulo
    ├── lib/                   api.js (fetch), utilidades.js, carrito.js, validacion.js, datos.js
    └── styles/main.css
```

## Endpoints de la API

Base: `http://localhost:3000/api`. Respuestas correctas: `{ "datos": ... }`. Errores: `{ "error": { "codigo", "mensaje", "detalles?" } }`.

| Método | Ruta | Acceso | Descripción | Respuestas |
|---|---|---|---|---|
| GET | `/salud` | Público | Estado del servidor | 200 |
| GET | `/productos` | Público | Camisetas activas con variantes | 200 |
| GET | `/productos/:slug` | Público | Una camiseta activa | 200, 404 |
| POST | `/pedidos` | Público | Crea un pedido de demostración; el servidor calcula el total y descuenta stock | 201, 409, 422 |
| GET | `/admin/productos` | Admin | Todas las camisetas, incluidas las retiradas | 200, 401, 403 |
| GET | `/admin/productos/:id` | Admin | Una camiseta por id | 200, 404 |
| POST | `/admin/productos` | Admin | Crea una camiseta con sus variantes | 201, 409, 422 |
| PUT | `/admin/productos/:id` | Admin | Reemplaza datos y variantes | 200, 404, 409, 422 |
| PATCH | `/admin/productos/:id` | Admin | Cambia `precio` y/o `activo` | 200, 404, 422 |
| PATCH | `/admin/productos/:id/variantes/:varianteId` | Admin | Cambia el `stock` de una variante | 200, 404, 422 |
| DELETE | `/admin/productos/:id` | Admin | Elimina; si tiene pedidos, la **desactiva** | 200, 404 |
| GET | `/admin/pedidos` | Admin | Lista de pedidos | 200 |

Otros códigos: 400 (JSON mal formado), 404 (ruta inexistente), 500 (error interno sin detalles para el cliente).

Ejemplo de pedido:

```bash
curl -X POST http://localhost:3000/api/pedidos -H "Content-Type: application/json" -d '{"cliente":{"nombre":"Ana Gómez","email":"ana@correo.co","telefono":"3001234567","ciudad":"Medellín","direccion":"Calle 10 # 40-20"},"items":[{"varianteId":"escudo-negro-M","cantidad":1}]}'
```

## Variables de entorno

| Archivo | Variable | Uso |
|---|---|---|
| `api/.env` | `PORT` | Puerto de la API (3000) |
| `api/.env` | `CORS_ORIGINS` | Orígenes permitidos separados por comas |
| `api/.env` | `API_ADMIN_TOKEN` | **Secreto** temporal de administración (etapa 4) |
| `frontend/.env` | `VITE_API_URL` | URL pública de la API |

Los archivos `.env` están en `.gitignore`; en el repositorio solo hay `.env.example` con valores ficticios.
Todo lo que empieza por `VITE_` queda visible en el navegador, por eso ahí nunca va un secreto.

## Instalación y ejecución local

Prerrequisitos: Node.js 20.19+ (o 22+) y npm.

```bash
cd backend && npm test
```

```bash
cd api && npm install && cp .env.example .env && npm run dev
```

```bash
cd frontend && npm install && cp .env.example .env && npm run dev
```

La API queda en http://localhost:3000/api y la tienda en http://localhost:5173. En `api/.env`, cambia
`API_ADMIN_TOKEN` por un valor largo y aleatorio, por ejemplo con `node -e "console.log(crypto.randomBytes(24).toString('hex'))"`.

Pruebas: `npm test` en `backend/` (7), `api/` (10) y `frontend/` (9).

---

## Bitácora por etapas

### Etapa 1 — Catálogo estático ✅

**Qué cambió**
- Repositorio iniciado con `.gitignore` en el primer commit (`.env`, `.env.*`, `node_modules/`, `dist/`, con excepción para `.env.example`).
- Cuatro vistas en HTML5 semántico: `header`, `nav`, `main`, `section`, `article`, `aside`, `footer`, `figure`, `fieldset`/`legend`, `address`, `data`.
- Encabezado fijo con logo, Inicio, Camisetas y acceso al carrito; franja de aviso y pie de página.
- Catálogo inspirado en la jerarquía de tiendas de moda: barra lateral de filtros (búsqueda, talla, color), barra de resultados con orden por precio y cuadrícula de tarjetas donde la foto domina.
- Plantillas ocultas para los estados de **carga**, **error** y **sin resultados** (se activarán con JavaScript).
- Imágenes originales generadas por código (SVG 4:5) con texto alternativo descriptivo.

**Qué probar**
1. Pasar el cursor sobre una tarjeta: la foto hace zoom a `scale(1.07)` en 250 ms y la celda no cambia de tamaño.
2. Navegar con `Tab`: el enlace “Saltar al contenido” aparece primero, el foco es visible y la tarjeta enfocada también hace zoom.
3. Reducir el ancho a 375 px: 2 columnas, filtros plegables en “Filtrar +”, sin desplazamiento horizontal.
4. Activar “Reducir movimiento” en el sistema operativo: el zoom desaparece.
5. Escritorio ≥ 1024 px: filtros en barra lateral fija y 4 columnas.

**Verificado en esta etapa** (navegador integrado, servidor local): carga de las 4 páginas, todas las imágenes cargan y tienen `alt`, zoom `matrix(1.07…)` con `overflow: hidden` y celda de igual ancho, vista móvil de 375 px sin desbordamiento horizontal (2 columnas) y escritorio con 4 columnas y filtros visibles.

**Decisiones técnicas para explicar**
- **Mobile first con Grid y Flexbox:** la cuadrícula usa `grid-template-columns: repeat(n, minmax(0, 1fr))`; se pasa de 2 a 3 y 4 columnas con media queries. Flexbox se usa para alinear el encabezado y los chips.
- **Zoom sin romper la cuadrícula:** `transform` no altera el flujo del documento y el contenedor con `aspect-ratio: 4/5` + `overflow: hidden` recorta el exceso.
- **Accesibilidad:** el zoom también responde a `:focus-visible`; `prefers-reduced-motion` lo desactiva; áreas táctiles de al menos 44 px; los filtros son un `<details>` nativo que se pliega en móvil sin JavaScript.
- **Logo:** se escala solo por altura (`height: 44px; width: auto`) para conservar su proporción; el favicon de 64 px sigue siendo legible.
- **Precios:** se marcan con `<data value="74900">` para que en la etapa 2 JavaScript lea el valor entero en pesos sin interpretar el texto formateado.
- **Estructura pensada para la migración:** CSS en `src/styles` e imágenes en `public/`, las mismas rutas que usará Vite en la etapa 3.

### Etapa 2 — Interacciones, filtros y carrito con JavaScript ✅

**Qué cambió**
- Los productos pasaron a `src/js/datos.js`: arreglo de objetos con precio entero en COP y stock por color y talla (`stock.negro.M = 10`). Cada combinación es una **variante**, igual que la futura tabla `product_variants`.
- El catálogo se pinta con JavaScript y muestra los estados de **carga** (petición simulada con `Promise` + `setTimeout`), **error** (con `?simularError=1` y botón Reintentar) y **sin resultados**.
- Búsqueda por nombre (sin importar tildes ni mayúsculas), filtros por talla y color combinables y orden por precio.
- Detalle dinámico según `?slug=`: galería por color, tallas agotadas deshabilitadas, mensaje de stock y botón activo solo con una variante disponible.
- Carrito en `localStorage`: agregar, cambiar cantidad (botones o escribiendo, con tope de stock), eliminar, subtotal, envío y total; contador del encabezado sincronizado en todas las páginas y pestañas.
- Formulario de pedido validado (nombre, correo, celular colombiano, ciudad y dirección) con mensajes por campo, `aria-invalid` y foco en el primer error. Al confirmar se muestra un número de pedido **local** de demostración y se vacía el carrito.
- Las imágenes se generan ahora por producto y color a partir de los mismos datos (30 SVG).

**Qué probar**
1. Catálogo: aparece “Cargando camisetas…” y luego 8 productos. Escribir `basica` → solo Armadura Básica.
2. Marcar Gris + XL → Armadura Básica, Hierro y Concreto (Calle 10 no tiene XL en gris). Las fotos cambian al color filtrado.
3. Ordenar por precio mayor a menor; buscar `zzz` → “Sin resultados” → Limpiar filtros.
4. Abrir `camisetas.html?simularError=1` → mensaje de error → Reintentar.
5. Detalle de Escudo: en blanco la XL está deshabilitada; en negro la XL tiene 1 unidad. Agregarla → el botón se desactiva porque ya está todo el stock en el carrito.
6. Carrito: + / − / escribir 50 (queda en el máximo disponible), Eliminar, recargar la página (se conserva). Por debajo de $200.000 el envío cuesta $12.000.
7. Enviar el formulario vacío → 5 errores; usar `6041234567` → pide celular que empiece por 3; datos válidos → número `EA-AAAAMMDD-NNNN`.

**Verificado en esta etapa** (navegador integrado y Node):
- `node frontend/scripts/probar-utilidades.mjs` → 7 pruebas superadas.
- En el navegador, con interacciones reales de clic y teclado: todos los pasos anteriores, producto inexistente (`?slug=no-existe`), vista móvil y escritorio. La consola solo muestra el error simulado a propósito.

**Decisiones técnicas para explicar**
- **Separación de responsabilidades:** `utilidades.js` y `validacion.js` son funciones puras (sin DOM), por eso se prueban en Node y se reutilizarán en React y en el servidor. Las páginas solo leen el DOM, llaman esas funciones y pintan el resultado.
- **Estructuras de datos:** el stock es un objeto anidado `{ color: { talla: unidades } }`; `variantesDe()` lo recorre con dos ciclos `for...of` para obtener una lista plana de variantes con `id` estable (`escudo-negro-XL`).
- **Copias en vez de mutaciones:** `ordenarProductos` hace `[...lista]` antes de `sort()` para no alterar el arreglo original.
- **Delegación de eventos:** un solo listener en el formulario o en la lista atiende todos los radios y botones aunque se vuelvan a pintar.
- **El stock manda:** el carrito nunca supera el stock de la variante, pero el precio guardado en el navegador solo es informativo. En la etapa 5 el servidor recalculará el total con los precios vigentes.
- **localStorage con `try/catch`:** si el almacenamiento está bloqueado o el dato está corrupto, el carrito empieza vacío en lugar de romper la página.
- **Accesibilidad:** `aria-live` en conteo y mensajes, `role="alert"` en errores, etiquetas en los controles de cantidad y foco devuelto al control correcto tras cada cambio.

### Etapa 3 — Migración a React + Vite ✅

**Qué cambió**
- `frontend/` ahora es un proyecto Vite con React 19 y React Router. Las páginas HTML sueltas se reemplazaron por rutas (`/camisetas`, `/camisetas/:slug`, `/carrito`), y el código anterior queda en el historial (`git checkout etapa-2`).
- La lógica sin DOM de la etapa 2 se conservó tal cual en `src/lib/` (datos, utilidades y validación). El carrito se reescribió como **funciones puras e inmutables** que devuelven un arreglo nuevo, como necesita `useState`.
- 9 componentes reutilizables y 5 páginas. `SelectorOpciones` sirve tanto para los filtros (checkbox) como para elegir color y talla en el detalle (radio).
- Estado del carrito **elevado** a `App.jsx` con el hook `useCarrito`: el encabezado recibe la cantidad por props, el detalle recibe `onAgregar` y la página del carrito recibe `onCambiarCantidad`, `onEliminar` y `onVaciar`.
- Filtros, orden, cantidad y pedido son **formularios controlados** (`value` + `onChange`).
- `src/lib/api.js` concentra el acceso a datos con `async/await`: en la etapa 4 solo cambia su interior por `fetch` y los componentes siguen igual.

**Qué probar** (con `npm run dev`)
1. Los mismos pasos de la etapa 2 (búsqueda, Gris + XL, orden, sin resultados, `?simularError=1` + Reintentar, Escudo negro XL, carrito, formulario).
2. Navegar con el menú: la página no se recarga (SPA) y el enlace activo queda subrayado.
3. Agregar desde el detalle y ver que el contador del encabezado cambia al instante (estado compartido).
4. `/camisetas/no-existe` y `/no-existe` → mensajes de no encontrado.

**Verificado en esta etapa**:
- `npm test` → 9 pruebas superadas (se agregaron las del carrito).
- `npm run build` → compilación correcta.
- En el navegador sobre `npm run dev`, con clics y teclado reales: inicio con destacados; búsqueda; Gris + XL → Armadura Básica, Hierro y Concreto con fotos grises; orden descendente; sin resultados y Limpiar filtros; carga → error → Reintentar; Escudo negro XL (1 unidad) que bloquea el segundo agregado; carrito con +, escribir 50 (queda en 10), eliminar (el foco pasa al título), recarga con el carrito conservado y envío de $12.000; formulario con 5 errores, teléfono fijo rechazado y pedido confirmado que vacía el carrito; rutas no encontradas; 4 columnas en escritorio, 2 en móvil sin desbordamiento y zoom `scale(1.07)` al pasar el cursor. En la consola solo aparece el error simulado a propósito.

**Decisiones técnicas para explicar**
- **Lifting state up y flujo unidireccional:** el carrito vive en el ancestro común (`App`). Los datos bajan por props y los cambios suben como llamadas a funciones; ningún hijo modifica el estado de otro directamente.
- **Inmutabilidad:** `agregarArticulo` usa `map`, `filter` y el operador spread para devolver arreglos y objetos nuevos. Si se modificara el mismo arreglo, React no detectaría el cambio.
- **Valores derivados:** la lista visible del catálogo y los totales del carrito se calculan en cada render a partir del estado; no se guardan en otro `useState` que podría desincronizarse.
- **Claves estables en `map()`:** se usa `slug` o el `id` de la variante (`escudo-negro-XL`), nunca el índice, porque el orden cambia al filtrar u ordenar.
- **Hooks personalizados:** `useCarrito` y `useProductos` agrupan estado y efectos para que las páginas se lean como interfaz.
- **`useEffect` con limpieza:** el detalle ignora la respuesta si el usuario ya cambió de producto (`activo = false`), y `useCarrito` quita el listener de `storage` al desmontar.
- **Renderizado condicional:** `cargando` → `error` → vacío → lista, en ese orden, tanto en el catálogo como en el detalle y el carrito.

### Etapa 4 — API REST con Express y consumo con `fetch` ✅

**Qué cambió**
- Nueva carpeta `backend/`: dominio (constantes, errores y validaciones del servidor), servicios de productos y pedidos, y un repositorio **en memoria** con la misma interfaz que tendrá el de Supabase. Los datos de demostración se movieron aquí.
- Nueva carpeta `api/`: Express 5 con rutas REST públicas y de administración, controladores, middlewares de validación, autenticación temporal por token, CORS configurable y un manejador central de errores con códigos HTTP coherentes.
- Las rutas de administración ya cubren el CRUD: crear (POST), consultar (GET), editar (PUT), cambiar precio, estado o stock (PATCH) y retirar (DELETE). Si la camiseta tiene pedidos, se desactiva en lugar de borrarse.
- El pedido se calcula en el servidor: el navegador solo envía `varianteId` y `cantidad`. Se valida todo el stock antes de descontar nada y se responde 409 si falta alguna unidad.
- El frontend consume la API con `fetch` + `async/await` (`src/lib/api.js`): tiempo máximo de 10 s, errores de red diferenciados de errores HTTP y mensajes del servidor visibles en la interfaz.
- El carrito confirma el pedido contra la API. Si otro comprador se llevó la última unidad, el carrito se ajusta solo y el formulario conserva los datos.
- Las variantes ahora llegan como lista `[{ id, color, talla, stock }]`, igual que la futura tabla `product_variants`.
- Imagen genérica por color para camisetas creadas sin fotos propias.

**Qué probar**
1. `npm test` en `backend/`, `api/` y `frontend/`.
2. Con API y frontend encendidos: el catálogo carga desde `GET /api/productos` (pestaña Red del navegador).
3. Apagar la API y recargar → “No pudimos conectar con el servidor” → encender la API → Reintentar.
4. Agregar Escudo negro XL al carrito, comprar esa misma unidad con `curl` y confirmar desde la tienda → 409 → el carrito se ajusta → confirmar de nuevo → número `EA-AAAAMMDD-000002`.
5. `curl -X POST http://localhost:3000/api/admin/productos` sin token → 401.
6. Crear una camiseta con el token y verla en `/camisetas` con la imagen genérica. Reiniciar la API → desaparece, porque aún no hay base de datos (etapa 5).

**Verificado en esta etapa**
- Pruebas automáticas: backend 7/7, API 10/10 (salud, catálogo, 404, CORS permitido y bloqueado, pedido con total del servidor y descuento de stock, 409 por agotado, 422, 400 por JSON inválido, 401 y 403, CRUD completo con desactivación) y frontend 9/9. `npm run build` correcto.
- En el navegador con la API real: catálogo con 8 productos vía `GET /api/productos` (200); API apagada → mensaje de error → Reintentar; carrito con 3 variantes; compra simultánea de la última Escudo negra XL por `curl` → `POST /api/pedidos` 409 → carrito ajustado → segundo envío 201 con total de $161.800 calculado por el servidor y stock descontado (Monograma gris M 2→1, Armadura negra M 10→9). Por `curl`: crear sin token → 401; con token → 201 y la camiseta aparece en el catálogo con imagen genérica.

**Decisiones técnicas para explicar**
- **Capas:** ruta → middleware → controlador → servicio → repositorio. El controlador solo traduce HTTP, el servicio tiene las reglas y el repositorio sabe dónde se guardan los datos. Cambiar a Supabase solo afecta al repositorio.
- **Inyección de dependencias:** `crearApp({ servicios, config })` y `crearServicios(repositorios)` reciben lo que necesitan; por eso las pruebas crean una app limpia en un puerto libre sin tocar datos reales.
- **No confiar en el cliente:** el servidor vuelve a validar el formulario e ignora cualquier precio que venga del navegador.
- **Atomicidad en memoria:** el repositorio revisa todo el stock y luego descuenta sin `await` intermedio, así nadie puede intercalar otro pedido. En Supabase se hará con una transacción SQL.
- **Errores uniformes:** `ErrorAplicacion` lleva el estado HTTP y un `codigo` (`STOCK_INSUFICIENTE`, `VALIDACION`...). El frontend decide qué hacer según ese código, no según el texto.
- **CORS y variables de entorno:** solo los orígenes de `CORS_ORIGINS` pueden llamar la API desde un navegador. `VITE_API_URL` es pública; `API_ADMIN_TOKEN` es secreta y solo vive en `api/.env`.
- **Token temporal:** se compara con `timingSafeEqual` y responde 401 sin credenciales y 403 si son incorrectas. En la etapa 5 se reemplaza por Supabase Auth con rol de administrador.
