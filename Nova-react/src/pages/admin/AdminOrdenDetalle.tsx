import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Boton from "../../components/Boton";
import EncabezadoAdmin from "../../components/EncabezadoAdmin";
import { ESTADOS_ORDEN, type EstadoOrden, type Orden } from "../../data/Orden";
import type { Producto } from "../../data/Producto";
import type { Sesion } from "../../data/Usuario";
import { formatearCLP, formatearFecha } from "../../formato";
import { mensajeDeError } from "../../services/api";
import OrdenService from "../../services/OrdenService";
import ProductoService from "../../services/ProductoService";

interface Props {
  sesion: Sesion | null;
}

function AdminOrdenDetalle({ sesion }: Props) {
  const { id } = useParams();

  const [orden, setOrden] = useState<Orden | null>(null);
  const [producto, setProducto] = useState<Producto | null>(null);
  const [cargando, setCargando] = useState(true);
  // Estado elegido en el select (todavía no guardado hasta apretar "Actualizar")
  const [estado, setEstado] = useState<EstadoOrden>("pendiente");
  const [mensaje, setMensaje] = useState("");

  // El backend solo deja cambiar el estado al administrador
  const puedeEditar = sesion?.tipoUsuario === "administrador";

  useEffect(() => {
    OrdenService.getOrdenById(Number(id))
      .then((o) => {
        setOrden(o);
        setEstado(o.estado);
        // La orden solo guarda el id del producto: lo pedimos para mostrar su nombre e imagen
        return ProductoService.getProductoById(o.idProducto)
          .then(setProducto)
          .catch(() => setProducto(null));
      })
      .catch(() => setOrden(null))
      .finally(() => setCargando(false));
  }, [id]);

  const volver = (
    <Link to="/admin/ordenes" className="btn btn-outline-primary">
      Volver a órdenes
    </Link>
  );

  if (!orden) {
    return (
      <>
        <EncabezadoAdmin
          titulo="Detalle de la orden"
          subtitulo={cargando ? "Cargando..." : "Orden no encontrada."}
        >
          {volver}
        </EncabezadoAdmin>
        <p>{cargando ? "Cargando orden..." : "No encontramos esa orden."}</p>
      </>
    );
  }

  // PUT /api/ordenes/{id} con el nuevo estado
  async function actualizarEstado() {
    if (!orden) return;
    try {
      const actualizada = await OrdenService.updateEstado(orden.id, estado);
      setOrden(actualizada);
      setMensaje("Estado actualizado.");
    } catch (error) {
      setMensaje(mensajeDeError(error, "No se pudo actualizar el estado."));
    }
  }

  const precioUnitario = orden.cantidad > 0 ? orden.total / orden.cantidad : 0;

  return (
    <>
      <EncabezadoAdmin
        titulo="Detalle de la orden"
        subtitulo={"#" + orden.id + " · " + formatearFecha(orden.fecha)}
      >
        {volver}
      </EncabezadoAdmin>

      <div className="card border-0 shadow-sm">
        <div className="card-body">
          <div className="row g-4 mb-4">
            <div className="col-12 col-md-6">
              <h2 className="h6">Cliente</h2>
              <p className="mb-0">Usuario #{orden.idUsuario}</p>
            </div>
            <div className="col-12 col-md-6">
              <h2 className="h6">Estado</h2>
              {puedeEditar ? (
                <div className="d-flex flex-wrap gap-2 align-items-center">
                  <select
                    className="form-select w-auto text-capitalize"
                    value={estado}
                    onChange={(e) => setEstado(e.target.value as EstadoOrden)}
                  >
                    {ESTADOS_ORDEN.map((e) => (
                      <option key={e} value={e}>
                        {e}
                      </option>
                    ))}
                  </select>
                  <Boton alHacerClic={actualizarEstado}>Actualizar</Boton>
                </div>
              ) : (
                <p className="mb-0 text-capitalize">{orden.estado}</p>
              )}
              {mensaje && <p className="small mb-0 mt-2">{mensaje}</p>}
            </div>
          </div>

          <div className="table-responsive">
            <table className="table align-middle">
              <thead>
                <tr>
                  <th scope="col">Producto</th>
                  <th scope="col">Precio</th>
                  <th scope="col">Cantidad</th>
                  <th scope="col">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <span className="d-flex align-items-center gap-2">
                      {producto && (
                        <img
                          src={"/img/" + producto.imagen}
                          alt=""
                          className="admin-miniatura"
                        />
                      )}
                      {producto ? producto.nombre : "Producto #" + orden.idProducto}
                    </span>
                  </td>
                  <td>{formatearCLP(precioUnitario)}</td>
                  <td>{orden.cantidad}</td>
                  <td>{formatearCLP(orden.total)}</td>
                </tr>
              </tbody>
              <tfoot>
                <tr>
                  <th colSpan={3} className="text-end">
                    Total
                  </th>
                  <th>{formatearCLP(orden.total)}</th>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}

export default AdminOrdenDetalle;
