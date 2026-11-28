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
| 3 | Migración a React + Vite | ⏳ Pendiente |
| 4 | Catálogo React consumiendo la API REST (Express) con `fetch` | ⏳ Pendiente |
| 5 | Servicios conectados a Supabase: CRUD persistente y pedidos | ⏳ Pendiente |
| 6 | Entrega: repositorio en GitHub y frontend publicado | ⏳ Pendiente |

**Publicaciones:** aún no hay repositorio remoto ni URL pública del frontend.

## Arquitectura final prevista

```
React (frontend/)  →  API REST Express (api/)  →  Servicios y repositorios (backend/)  →  Supabase PostgreSQL
```

- `frontend/` — hoy: HTML + CSS + JavaScript con módulos ES (etapa 2). Desde la etapa 3: React + Vite.
- `api/` — se crea en la etapa 4.
- `backend/` — se crea en la etapa 4–5 (servicios, migraciones SQL y datos de demostración).

## Estructura actual

```
frontend/
├── index.html            Inicio: presentación de la marca y destacados
├── camisetas.html        Catálogo (lo pinta src/js/catalogo.js)
├── producto.html         Detalle según ?slug= (src/js/producto.js)
├── carrito.html          Carrito y pedido de demostración (src/js/pagina-carrito.js)
├── public/
│   ├── favicon.png       Monograma EA a 64 px
│   └── img/
│       ├── logo-ea.png           Logo recortado sin deformar
│       ├── logo-original.jpg     Archivo del logo entregado
│       └── productos/*.svg       30 imágenes originales (producto × color × vista), 4:5
├── scripts/
│   ├── generar-imagenes.mjs      Genera las imágenes a partir de src/js/datos.js
│   └── probar-utilidades.mjs     Pruebas de filtros, orden, stock y validación
└── src/
    ├── js/
    │   ├── datos.js              Productos, precios en COP enteros y stock por talla y color
    │   ├── utilidades.js         Formato COP, variantes, filtros y orden (funciones puras)
    │   ├── carrito.js            Carrito en localStorage y contador del encabezado
    │   ├── catalogo.js           Página de catálogo: estados, filtros y orden
    │   ├── producto.js           Página de detalle: selección de variante
    │   ├── pagina-carrito.js     Página de carrito: cantidades y pedido
    │   └── validacion.js         Reglas del formulario de pedido
    └── styles/main.css   Estilos (mobile first, Flexbox y Grid)
```

## Cómo ejecutar

Prerrequisitos: Node.js 20+ y Python 3 (u otro servidor estático).

Desde la etapa 2 el sitio usa módulos de JavaScript (`<script type="module">`), que los navegadores
no cargan con `file://`. Hay que servirlo por HTTP:

```bash
cd frontend
python3 -m http.server 5500
```

Abrir http://localhost:5500.

Pruebas de la lógica y regeneración de imágenes:

```bash
node frontend/scripts/probar-utilidades.mjs
```

```bash
node frontend/scripts/generar-imagenes.mjs
```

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
