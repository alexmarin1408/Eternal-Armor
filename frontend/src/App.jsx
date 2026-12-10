import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Encabezado from './components/Encabezado.jsx';
import Pie from './components/Pie.jsx';
import Inicio from './pages/Inicio.jsx';
import Catalogo from './pages/Catalogo.jsx';
import Detalle from './pages/Detalle.jsx';
import Carrito from './pages/Carrito.jsx';
import Checkout from './pages/Checkout.jsx';
import PedidoConfirmado from './pages/PedidoConfirmado.jsx';
import BolsaLateral from './components/BolsaLateral.jsx';
import BurbujaAyuda from './components/BurbujaAyuda.jsx';
import NoEncontrada from './pages/NoEncontrada.jsx';
import Estado from './components/Estado.jsx';

// La administración (y el cliente de Supabase Auth) se descarga solo al entrar a /admin:
// los compradores no cargan ese código.
const Admin = lazy(() => import('./pages/Admin.jsx'));
import { useCarrito } from './hooks/useCarrito.js';
import { contarArticulos } from './lib/carrito.js';

/**
 * Componente raíz.
 * El estado del carrito vive AQUÍ (lifting state up) porque lo necesitan
 * el encabezado (contador), el detalle (agregar) y la página del carrito.
 * Los datos bajan por props y los cambios suben por funciones (flujo unidireccional).
 */
export default function App() {
  const carrito = useCarrito();
  const { pathname } = useLocation();
  const [bolsaAbierta, setBolsaAbierta] = useState(false);
  const cerrarBolsa = useCallback(() => setBolsaAbierta(false), []);

  // Al agregar una camiseta se abre la bolsa lateral, como en las tiendas en línea
  function agregarYMostrar(articulo, cantidad) {
    carrito.agregar(articulo, cantidad);
    setBolsaAbierta(true);
  }

  // Al cambiar de página se vuelve al inicio del documento y se cierra la bolsa
  useEffect(() => {
    window.scrollTo(0, 0);
    setBolsaAbierta(false);
  }, [pathname]);

  return (
    <>
      <a className="skip-link" href="#contenido">Saltar al contenido</a>
      <p className="franja-aviso">Envío gratis en Colombia por compras desde $200.000</p>
      <Encabezado cantidadCarrito={contarArticulos(carrito.articulos)} onAbrirBolsa={() => setBolsaAbierta(true)} />
      <BolsaLateral
        abierta={bolsaAbierta}
        articulos={carrito.articulos}
        onCerrar={cerrarBolsa}
        onCambiarCantidad={carrito.cambiar}
        onEliminar={carrito.eliminar}
      />

      {/* key = ruta: al cambiar de página el contenedor se vuelve a montar y su animación de entrada se repite */}
      <div key={pathname} className="transicion-pagina">
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="/camisetas" element={<Catalogo />} />
          <Route
            path="/camisetas/:slug"
            element={<Detalle articulos={carrito.articulos} onAgregar={agregarYMostrar} />}
          />
          <Route
            path="/carrito"
            element={
              <Carrito
                articulos={carrito.articulos}
                onCambiarCantidad={carrito.cambiar}
                onEliminar={carrito.eliminar}
              />
            }
          />
          <Route
            path="/checkout"
            element={
              <Checkout
                articulos={carrito.articulos}
                onCambiarCantidad={carrito.cambiar}
                onEliminar={carrito.eliminar}
                onVaciar={carrito.vaciar}
              />
            }
          />
          <Route path="/pedido-confirmado" element={<PedidoConfirmado />} />
          <Route
            path="/admin"
            element={
              <Suspense fallback={<main id="contenido" className="contenedor seccion"><Estado tipo="carga" titulo="Cargando administración…" /></main>}>
                <Admin />
              </Suspense>
            }
          />
          <Route path="*" element={<NoEncontrada />} />
        </Routes>
      </div>

      <Pie />
      <BurbujaAyuda />
    </>
  );
}
