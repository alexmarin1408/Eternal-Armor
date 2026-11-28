import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import SelectorOpciones from '../components/SelectorOpciones.jsx';
import Estado from '../components/Estado.jsx';
import { useTitulo } from '../hooks/useTitulo.js';
import { obtenerProducto } from '../lib/api.js';
import { TALLAS } from '../lib/datos.js';
import { formatearCOP, rutaImagen, coloresDe, nombreColor, stockDe as stockVariante, varianteDe, usarImagenGenerica } from '../lib/utilidades.js';
import { cantidadEnCarrito } from '../lib/carrito.js';

/** Props: articulos (carrito actual) y onAgregar (sube el cambio a App) */
export default function Detalle({ articulos, onAgregar }) {
  const { slug } = useParams();
  const [parametros, setParametros] = useSearchParams();

  const [producto, setProducto] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [color, setColor] = useState(null);
  const [talla, setTalla] = useState(null);
  const [mensaje, setMensaje] = useState('');

  useTitulo(producto?.nombre ?? (cargando ? 'Cargando' : 'Producto no encontrado'));

  useEffect(() => {
    let activo = true; // evita actualizar el estado si el usuario ya cambió de página
    setCargando(true);
    setError(null);
    setMensaje('');
    setTalla(null);

    obtenerProducto(slug)
      .then((encontrado) => {
        if (!activo) return;
        setProducto(encontrado);
        if (encontrado) {
          const colores = coloresDe(encontrado);
          const colorUrl = parametros.get('color');
          const conStock = colores.find((c) => TALLAS.some((t) => stockVariante(encontrado, c, t) > 0));
          setColor(colores.includes(colorUrl) ? colorUrl : conStock ?? colores[0]);
        }
      })
      .catch((e) => activo && setError(e.message))
      .finally(() => activo && setCargando(false));

    return () => {
      activo = false;
    };
    // Solo se vuelve a cargar si cambia el slug
  }, [slug]);

  if (cargando) {
    return <main id="contenido" className="contenedor seccion"><Estado tipo="carga" titulo="Cargando camiseta…" /></main>;
  }
  if (error || !producto) {
    return (
      <main id="contenido" className="contenedor seccion">
        <Estado tipo="error" titulo={error ? 'No pudimos cargar esta camiseta' : 'No encontramos esta camiseta'}>
          <p>{error ?? 'Puede que el enlace esté incompleto o que el producto ya no exista.'}</p>
          <Link className="boton" to="/camisetas">Volver al catálogo</Link>
        </Estado>
      </main>
    );
  }

  const stockDe = (c, t) => stockVariante(producto, c, t);
  const variante = talla ? varianteDe(producto, color, talla) : null;
  const id = variante?.id; // id real de la variante que envía la API
  const stock = variante?.stock ?? 0;
  const disponibles = stock - cantidadEnCarrito(articulos, id);

  let textoStock = 'Elige una talla para ver las unidades disponibles.';
  if (talla && stock === 0) textoStock = 'Esta combinación está agotada.';
  else if (talla && disponibles <= 0) textoStock = 'Ya tienes en el carrito todas las unidades disponibles.';
  else if (talla) textoStock = `${stock} ${stock === 1 ? 'unidad disponible' : 'unidades disponibles'} en ${nombreColor(color).toLowerCase()} talla ${talla}.`;

  function cambiarColor(nuevo) {
    setColor(nuevo);
    // El color queda en la URL para que el enlace compartido abra el mismo color.
    // replace: no se llena el historial con un paso por cada color probado.
    setParametros({ color: nuevo }, { replace: true, preventScrollReset: true });
    setMensaje('');
    if (talla && stockDe(nuevo, talla) === 0) setTalla(null);
  }

  function agregar(evento) {
    evento.preventDefault();
    if (!variante || disponibles <= 0) return;
    onAgregar({
      id,
      slug: producto.slug,
      nombre: producto.nombre,
      color,
      talla,
      precio: producto.precio,
      imagen: rutaImagen(producto.slug, color),
      stock,
    });
    setMensaje(`Agregaste ${producto.nombre} (${nombreColor(color)}, ${talla}) al carrito.`);
  }

  return (
    <main id="contenido" className="contenedor">
      <nav className="migas" aria-label="Ruta de navegación">
        <ol>
          <li><Link to="/">Inicio</Link></li>
          <li><Link to="/camisetas">Camisetas</Link></li>
          <li aria-current="page">{producto.nombre}</li>
        </ol>
      </nav>

      <article className="detalle">
        <div className="galeria">
          {['frente', 'espalda'].map((vista) => (
            <figure key={vista}>
              {/* key con el color: al cambiar de color la imagen nueva entra con un fundido */}
              <img
                key={color}
                src={rutaImagen(producto.slug, color, vista)}
                onError={usarImagenGenerica(color, vista)}
                width="800"
                height="1000"
                alt={`Camiseta ${producto.nombre} color ${nombreColor(color).toLowerCase()}, vista ${vista === 'frente' ? 'frontal' : 'de la espalda'}`}
              />
            </figure>
          ))}
        </div>

        <div className="ficha">
          <h1 className="ficha__nombre">{producto.nombre}</h1>
          <p className="ficha__precio">
            <data value={producto.precio}>{formatearCOP(producto.precio)}</data> <small>COP</small>
          </p>
          <p className="ficha__descripcion">{producto.descripcion}</p>

          <form className="ficha" aria-label="Elegir variante" onSubmit={agregar}>
            <SelectorOpciones
              leyenda="Color"
              nombre="color"
              opciones={coloresDe(producto).map((c) => ({ valor: c, etiqueta: nombreColor(c), muestra: c }))}
              seleccion={color}
              onCambiar={cambiarColor}
            />
            <SelectorOpciones
              leyenda="Talla"
              nombre="talla"
              opciones={TALLAS.map((t) => ({ valor: t, etiqueta: t, deshabilitada: stockDe(color, t) === 0 }))}
              seleccion={talla}
              onCambiar={(t) => {
                setTalla(t);
                setMensaje('');
              }}
            />

            <p className="ficha__stock" aria-live="polite">{textoStock}</p>

            <button className="boton" type="submit" disabled={!talla || disponibles <= 0}>
              Agregar al carrito
            </button>
            <p className="mensaje" role="status">
              {mensaje && (
                <>
                  {mensaje} <Link to="/carrito">Ver carrito</Link>
                </>
              )}
            </p>
          </form>

          <ul className="ficha__detalles">
            <li>{producto.corte === 'oversize' ? 'Corte oversize, hombro caído' : 'Corte regular'}</li>
            <li>100 % algodón, 220 g/m²</li>
            <li>Estampado en serigrafía</li>
            <li>Lavar al revés en agua fría</li>
          </ul>
        </div>
      </article>
    </main>
  );
}
