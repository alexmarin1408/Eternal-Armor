import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import FormularioLogin from '../components/admin/FormularioLogin.jsx';
import FormularioNuevaClave from '../components/admin/FormularioNuevaClave.jsx';
import FormularioProducto from '../components/admin/FormularioProducto.jsx';
import Estado from '../components/Estado.jsx';
import { useSesion } from '../hooks/useSesion.js';
import { useTitulo } from '../hooks/useTitulo.js';
import { supabase, supabaseConfigurado } from '../lib/supabase.js';
import { admin } from '../lib/api.js';
import { METODOS_PAGO } from '../lib/datos.js';
import { formatearCOP, stockTotal } from '../lib/utilidades.js';

/**
 * Vista protegida de gestión de camisetas.
 * El navegador solo inicia sesión; cada acción viaja a la API con el token,
 * y es la API la que verifica la sesión y el rol de administrador.
 */
export default function Admin() {
  useTitulo('Administración');
  const { sesion, cargando: cargandoSesion, recuperando, terminarRecuperacion } = useSesion();
  // Mientras se elige la contraseña nueva no se carga la administración
  const token = recuperando ? undefined : sesion?.access_token;

  const [productos, setProductos] = useState([]);
  const [pedidos, setPedidos] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);
  const [editando, setEditando] = useState(undefined); // undefined: lista · null: crear · objeto: editar
  const [mensaje, setMensaje] = useState('');

  const cargar = useCallback(async () => {
    if (!token) return;
    setCargando(true);
    setError(null);
    try {
      const [listaProductos, listaPedidos] = await Promise.all([admin.listarProductos(token), admin.listarPedidos(token)]);
      setProductos(listaProductos);
      setPedidos(listaPedidos);
    } catch (e) {
      setError(e);
    } finally {
      setCargando(false);
    }
  }, [token]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  async function ejecutar(accion, textoExito) {
    setMensaje('');
    try {
      const resultado = await accion();
      setMensaje(typeof textoExito === 'function' ? textoExito(resultado) : textoExito);
      await cargar();
    } catch (e) {
      setMensaje(`Error: ${e.message}`);
    }
  }

  async function guardar(datos) {
    // Si falla, el error llega al formulario y allí se muestra
    if (editando) await admin.reemplazarProducto(token, editando.id, datos);
    else await admin.crearProducto(token, datos);
    setMensaje(editando ? `Se guardaron los cambios de ${datos.nombre}.` : `Se creó ${datos.nombre}.`);
    setEditando(undefined);
    await cargar();
  }

  function retirar(producto) {
    const ok = window.confirm(`¿Retirar "${producto.nombre}" del catálogo? Si tiene pedidos se desactivará; si no, se eliminará.`);
    if (ok) ejecutar(() => admin.retirarProducto(token, producto.id), (r) => r.mensaje);
  }

  /* ---------- Renderizado condicional según el estado de la sesión ---------- */

  let contenido;
  if (!supabaseConfigurado) {
    contenido = <Estado tipo="error" titulo="Supabase no está configurado"><p>Define VITE_SUPABASE_URL y VITE_SUPABASE_PUBLISHABLE_KEY en frontend/.env.</p></Estado>;
  } else if (cargandoSesion) {
    contenido = <Estado tipo="carga" titulo="Comprobando sesión…" />;
  } else if (!sesion) {
    contenido = <FormularioLogin />;
  } else if (recuperando) {
    contenido = (
      <FormularioNuevaClave
        onListo={() => {
          terminarRecuperacion();
          setMensaje('Tu contraseña se actualizó.');
        }}
      />
    );
  } else if (error?.status === 403 || error?.status === 401) {
    contenido = (
      <Estado tipo="error" titulo="Acceso denegado">
        <p>{error.message}</p>
        <button className="boton" type="button" onClick={() => supabase.auth.signOut()}>Cerrar sesión</button>
      </Estado>
    );
  } else if (error) {
    contenido = (
      <Estado tipo="error" titulo="No pudimos cargar la administración">
        <p>{error.message}</p>
        <button className="boton" type="button" onClick={cargar}>Reintentar</button>
      </Estado>
    );
  } else if (editando !== undefined) {
    contenido = (
      <FormularioProducto
        key={editando?.id ?? 'nuevo'}
        producto={editando}
        token={token}
        onGuardar={guardar}
        onCancelar={() => setEditando(undefined)}
        onFotos={(actualizado) => setProductos((lista) => lista.map((p) => (p.id === actualizado.id ? actualizado : p)))}
      />
    );
  } else {
    contenido = (
      <>
        <div className="barra-resultados">
          <p>{cargando ? 'Cargando…' : `${productos.length} camisetas (${productos.filter((p) => !p.activo).length} retiradas)`}</p>
          <button className="boton" type="button" onClick={() => setEditando(null)}>Nueva camiseta</button>
        </div>

        <div className="tabla-contenedor">
          <table className="tabla">
            <caption className="visually-hidden">Camisetas del catálogo</caption>
            <thead>
              <tr>
                <th scope="col">Camiseta</th>
                <th scope="col">Precio</th>
                <th scope="col">Stock</th>
                <th scope="col">Estado</th>
                <th scope="col"><span className="visually-hidden">Acciones</span></th>
              </tr>
            </thead>
            <tbody>
              {productos.map((p) => (
                <tr key={p.id} className={p.activo ? '' : 'tabla__fila--inactiva'}>
                  <th scope="row">
                    {p.activo ? <Link to={`/camisetas/${p.slug}`}>{p.nombre}</Link> : p.nombre}
                    <span className="tabla__sub">{p.variantes.length} variantes</span>
                  </th>
                  <td>{formatearCOP(p.precio)}</td>
                  <td>{stockTotal(p)}</td>
                  <td><span className={p.activo ? 'insignia' : 'insignia insignia--apagada'}>{p.activo ? 'Activa' : 'Retirada'}</span></td>
                  <td className="tabla__acciones">
                    <button type="button" className="enlace-boton" onClick={() => setEditando(p)}>Editar<span className="visually-hidden"> {p.nombre}</span></button>
                    <button type="button" className="enlace-boton" onClick={() => ejecutar(() => admin.cambiarEstado(token, p.id, !p.activo), `${p.nombre}: ${p.activo ? 'desactivada' : 'activada'}.`)}>
                      {p.activo ? 'Desactivar' : 'Activar'}<span className="visually-hidden"> {p.nombre}</span>
                    </button>
                    <button type="button" className="enlace-boton" onClick={() => retirar(p)}>Retirar<span className="visually-hidden"> {p.nombre}</span></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <section className="seccion" aria-labelledby="pedidos-titulo">
          <h2 id="pedidos-titulo" className="resumen__titulo">Últimos pedidos</h2>
          {pedidos.length === 0 ? (
            <p className="disponibilidad">Aún no hay pedidos.</p>
          ) : (
            <div className="tabla-contenedor">
              <table className="tabla">
                <thead>
                  <tr><th scope="col">Número</th><th scope="col">Cliente</th><th scope="col">Entrega</th><th scope="col">Artículos</th><th scope="col">Pago</th><th scope="col">Total</th></tr>
                </thead>
                <tbody>
                  {pedidos.slice(0, 10).map((pedido) => (
                    <tr key={pedido.id}>
                      <th scope="row">{pedido.numero}</th>
                      <td>
                        {pedido.cliente.nombre} {pedido.cliente.apellido}
                        {pedido.cliente.documento && <span className="tabla__sub">{pedido.cliente.tipoDocumento} {pedido.cliente.documento}</span>}
                      </td>
                      <td>
                        {pedido.cliente.ciudad}
                        {pedido.cliente.departamento && <span className="tabla__sub">{pedido.cliente.departamento}</span>}
                      </td>
                      <td>{pedido.items.map((i) => `${i.cantidad}× ${i.nombre} ${i.color} ${i.talla}`).join(', ')}</td>
                      <td>{METODOS_PAGO[pedido.metodoPago]?.nombre ?? '—'}</td>
                      <td>{formatearCOP(pedido.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </>
    );
  }

  return (
    <main id="contenido" className="contenedor">
      <header className="catalogo__cabecera admin__cabecera">
        <h1 className="catalogo__titulo">Administración</h1>
        {sesion && (
          <p className="admin__sesion">
            {sesion.user.email}{' '}
            <button type="button" className="enlace-boton" onClick={() => supabase.auth.signOut()}>Cerrar sesión</button>
          </p>
        )}
      </header>
      <p className="mensaje" role="status">{mensaje}</p>
      {contenido}
    </main>
  );
}
