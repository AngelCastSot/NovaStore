import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import EncabezadoAdmin from "../../components/EncabezadoAdmin";
import { ESTADOS_ORDEN, type Orden } from "../../data/Orden";
import { formatearCLP, formatearFecha } from "../../formato";
import { useProductos } from "../../hooks/useProductos";
import { mensajeDeError } from "../../services/api";
import OrdenService from "../../services/OrdenService";

function AdminOrdenes() {
  const [filtroEstado, setFiltroEstado] = useState("todos");
  const [ordenes, setOrdenes] = useState<Orden[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  // Cada orden solo guarda el id del producto, así que pedimos
  // el catálogo para poder mostrar el nombre.
  const { productos } = useProductos();

  // GET /api/ordenes (solo administrador y vendedor)
  useEffect(() => {
    OrdenService.getAllOrdenes()
      .then(setOrdenes)
      .catch((e) => setError(mensajeDeError(e, "No se pudieron cargar las órdenes.")))
      .finally(() => setCargando(false));
  }, []);

  function nombreProducto(idProducto: number): string {
    return productos.find((p) => p.id === idProducto)?.nombre ?? "Producto #" + idProducto;
  }

  // Solo las órdenes que coinciden con el estado elegido, las más nuevas primero
  const lista = ordenes
    .filter((orden) => filtroEstado === "todos" || orden.estado === filtroEstado)
    .sort((a, b) => b.id - a.id);

  return (
    <>
      <EncabezadoAdmin
        titulo="Órdenes de compra"
        subtitulo="Pedidos generados desde el carrito de la tienda."
      />

      <div className="row g-3 mb-4">
        <div className="col-12 col-md-6 col-lg-4">
          <label className="form-label fw-semibold" htmlFor="filtroEstado">
            Estado
          </label>
          <select
            id="filtroEstado"
            className="form-select text-capitalize"
            value={filtroEstado}
            onChange={(e) => setFiltroEstado(e.target.value)}
          >
            <option value="todos">Todos</option>
            {ESTADOS_ORDEN.map((estado) => (
              <option key={estado} value={estado}>
                {estado}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="table-responsive">
        <table className="table align-middle bg-white">
          <thead>
            <tr>
              <th scope="col">N° orden</th>
              <th scope="col">Fecha</th>
              <th scope="col">Cliente</th>
              <th scope="col">Producto</th>
              <th scope="col">Cantidad</th>
              <th scope="col">Total</th>
              <th scope="col">Estado</th>
              <th scope="col">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {lista.length === 0 ? (
              <tr>
                <td colSpan={8} className="text-center py-4">
                  {cargando
                    ? "Cargando órdenes..."
                    : error || "Todavía no hay órdenes registradas."}
                </td>
              </tr>
            ) : (
              lista.map((orden) => (
                <tr key={orden.id}>
                  <td>#{orden.id}</td>
                  <td className="small">{formatearFecha(orden.fecha)}</td>
                  <td>Usuario #{orden.idUsuario}</td>
                  <td>{nombreProducto(orden.idProducto)}</td>
                  <td>{orden.cantidad}</td>
                  <td>{formatearCLP(orden.total)}</td>
                  <td>
                    <span className="badge text-bg-light text-capitalize">
                      {orden.estado}
                    </span>
                  </td>
                  <td>
                    <div className="admin-acciones-tabla">
                      <Link
                        to={"/admin/ordenes/" + orden.id}
                        className="btn btn-outline-secondary"
                      >
                        Ver detalle
                      </Link>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default AdminOrdenes;
