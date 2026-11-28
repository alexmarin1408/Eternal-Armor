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
| 4 | Catálogo React consumiendo la API REST (Express) con `fetch` | ⏳ Pendiente |
| 5 | Servicios conectados a Supabase: CRUD persistente y pedidos | ⏳ Pendiente |
| 6 | Entrega: repositorio en GitHub y frontend publicado | ⏳ Pendiente |

**Publicaciones:** aún no hay repositorio remoto ni URL pública del frontend.

## Arquitectura final prevista

```
React (frontend/)  →  API REST Express (api/)  →  Servicios y repositorios (backend/)  →  Supabase PostgreSQL
```

- `frontend/` — React + Vite (desde la etapa 3).
- `api/` — se crea en la etapa 4.
- `backend/` — se crea en la etapa 4–5 (servicios, migraciones SQL y datos de demostración).

## Estructura actual

```
frontend/
├── index.html                 Punto de entrada de Vite (<div id="root">)
├── vite.config.js
├── package.json               Scripts: dev, build, preview, test, imagenes
├── public/                    Archivos servidos tal cual: favicon, logo e imágenes de camisetas
├── scripts/
│   ├── generar-imagenes.mjs   Genera las 30 imágenes SVG a partir de src/lib/datos.js
│   └── probar-utilidades.mjs  Pruebas de filtros, orden, stock, carrito y validación
└── src/
    ├── main.jsx               Monta <App /> dentro de <BrowserRouter>
    ├── App.jsx                Rutas y estado del carrito (estado elevado)
    ├── components/            Piezas reutilizables
    │   ├── Encabezado.jsx         Logo, navegación y contador del carrito (props)
    │   ├── Pie.jsx
    │   ├── TarjetaProducto.jsx    Tarjeta del catálogo
    │   ├── Filtros.jsx            Formulario controlado de búsqueda, talla y color
    │   ├── SelectorOpciones.jsx   Grupo de chips radio/checkbox (filtros y detalle)
    │   ├── Estado.jsx             Mensajes de carga, error y vacío
    │   ├── ControlCantidad.jsx    − [n] + con tope de stock
    │   ├── LineaCarrito.jsx       Fila del carrito
    │   └── FormularioPedido.jsx   Formulario controlado con validación
    ├── pages/                 Una por ruta: Inicio, Catalogo, Detalle, Carrito, NoEncontrada
    ├── hooks/
    │   ├── useCarrito.js          useState + localStorage + sincronización entre pestañas
    │   ├── useProductos.js        Carga del catálogo con estados de carga y error
    │   └── useTitulo.js           Título de la pestaña
    ├── lib/                   Lógica sin React (se prueba en Node)
    │   ├── datos.js               Productos, precios en COP enteros y stock por talla y color
    │   ├── api.js                 Acceso a datos (hoy simulado; en la etapa 4, fetch a la API)
    │   ├── utilidades.js          Formato COP, variantes, filtros y orden
    │   ├── carrito.js             Reglas del carrito como funciones puras e inmutables
    │   └── validacion.js          Reglas del formulario de pedido
    └── styles/main.css        Estilos (mobile first, Flexbox y Grid)
```

### Rutas

| Ruta | Página |
|---|---|
| `/` | Inicio |
| `/camisetas` | Catálogo con filtros |
| `/camisetas/:slug?color=` | Detalle de una camiseta |
| `/carrito` | Carrito y pedido de demostración |
| cualquier otra | Página no encontrada |

## Cómo ejecutar

Prerrequisitos: Node.js 20.19+ (o 22+) y npm.

```bash
cd frontend
npm install
npm run dev
```

Abrir http://localhost:5173.

Otros comandos (desde `frontend/`):

```bash
npm test
```

```bash
npm run build
```

```bash
npm run imagenes
```

`npm test` ejecuta las pruebas de la lógica, `npm run build` genera la versión de producción en `dist/` y `npm run imagenes` regenera los SVG.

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
