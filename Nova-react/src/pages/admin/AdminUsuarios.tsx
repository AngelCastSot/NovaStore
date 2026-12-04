import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import Boton from "../../components/Boton";
import EncabezadoAdmin from "../../components/EncabezadoAdmin";
import type { Sesion } from "../../data/Usuario";
import { mensajeDeError } from "../../services/api";
import UsuarioService, { type UsuarioAdmin } from "../../services/UsuarioService";

interface Props {
  sesion: Sesion | null;
}

function AdminUsuarios({ sesion }: Props) {
  const [usuarios, setUsuarios] = useState<UsuarioAdmin[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [texto, setTexto] = useState("");
  const [tipo, setTipo] = useState("todos");

  // Los usuarios se piden al backend (GET /api/usuarios)
  useEffect(() => {
    UsuarioService.getUsuarios()
      .then(setUsuarios)
      .catch((e) => setError(mensajeDeError(e, "No se pudieron cargar los usuarios.")))
      .finally(() => setCargando(false));
  }, []);

  // Solo el administrador puede ver esta página
  if (sesion?.tipoUsuario !== "administrador") {
    return <Navigate to="/admin" replace />;
  }

  const busqueda = texto.trim().toLowerCase();
  const lista = usuarios.filter((u) => {
    const coincideTexto =
      u.run.toLowerCase().includes(busqueda) ||
      u.nombre.toLowerCase().includes(busqueda) ||
      u.correo.toLowerCase().includes(busqueda);
    const coincideTipo = tipo === "todos" || u.tipoUsuario === tipo;
    return coincideTexto && coincideTipo;
  });

  const eliminar = async (id: number) => {
    if (!confirm("¿Eliminar esta cuenta?")) return;
    try {
      await UsuarioService.deleteUsuario(id);
      setUsuarios(usuarios.filter((u) => u.id !== id));
    } catch (e) {
      setError(mensajeDeError(e, "No se pudo eliminar el usuario."));
    }
  };

  return (
    <>
      <EncabezadoAdmin
        titulo="Usuarios"
        subtitulo="Mantenedor de las cuentas del sistema."
      >
        <Link to="/admin/usuarios/nuevo" className="btn btn-primary">
          Nuevo usuario
        </Link>
      </EncabezadoAdmin>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="row g-3 mb-4">
        <div className="col-12 col-md-6 col-lg-4">
          <label className="form-label fw-semibold" htmlFor="buscador">
            Buscar
          </label>
          <input
            type="search"
            id="buscador"
            className="form-control"
            placeholder="RUN, nombre o correo"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
          />
        </div>
        <div className="col-12 col-md-6 col-lg-4">
          <label className="form-label fw-semibold" htmlFor="filtroTipo">
            Tipo de usuario
          </label>
          <select
            id="filtroTipo"
            className="form-select"
            value={tipo}
            onChange={(e) => setTipo(e.target.value)}
          >
            <option value="todos">Todos</option>
            <option value="administrador">Administrador</option>
            <option value="vendedor">Vendedor</option>
            <option value="cliente">Cliente</option>
          </select>
        </div>
      </div>

      <div className="table-responsive">
        <table className="table align-middle bg-white">
          <thead>
            <tr>
              <th scope="col">RUN</th>
              <th scope="col">Nombre</th>
              <th scope="col">Correo</th>
              <th scope="col">Tipo</th>
              <th scope="col">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {lista.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-4">
                  {cargando ? "Cargando usuarios..." : "No hay usuarios con esos filtros."}
                </td>
              </tr>
            ) : (
              lista.map((u) => {
                return (
                  <tr key={u.id}>
                    <td>{u.run}</td>
                    <td>{u.nombre}</td>
                    <td>{u.correo}</td>
                    <td>
                      <span className="badge text-bg-light text-capitalize">
                        {u.tipoUsuario}
                      </span>
                    </td>
                    <td>
                      <div className="admin-acciones-tabla">
                        <Link
                          to={"/admin/usuarios/" + u.id + "/editar"}
                          className="btn btn-outline-primary"
                        >
                          Editar
                        </Link>
                        {/* Nadie puede eliminar su propia cuenta */}
                        <Boton
                          clase="btn btn-outline-danger"
                          desactivado={sesion.correo === u.correo}
                          titulo={
                            sesion.correo === u.correo
                              ? "No puedes eliminar tu propia cuenta"
                              : undefined
                          }
                          alHacerClic={() => eliminar(u.id)}
                        >
                          Eliminar
                        </Boton>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default AdminUsuarios;
