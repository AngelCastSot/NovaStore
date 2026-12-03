import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import Boton from "../../components/Boton";
import Campo from "../../components/Campo";
import EncabezadoAdmin from "../../components/EncabezadoAdmin";
import type { Sesion, TipoUsuario } from "../../data/Usuario";
import { mensajeDeError } from "../../services/api";
import UsuarioService from "../../services/UsuarioService";
import {
  esRequerido,
  tieneLargoMaximo,
  tieneLargoMinimo,
  validarCampo,
  type Errores,
  type Regla,
} from "../../validaciones";

interface Props {
  sesion: Sesion | null;
}

const PATRON_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Sirve para crear un usuario (/admin/usuarios/nuevo)
// y para editarlo (/admin/usuarios/:id/editar).
// Los datos se guardan en la base de datos a través del backend (/api/usuarios).
function AdminUsuarioForm({ sesion }: Props) {
  const { id } = useParams(); // si hay id, estamos editando
  const navigate = useNavigate();
  const editando = Boolean(id);

  const [valores, setValores] = useState<Record<string, string>>({
    run: "",
    tipoUsuario: "",
    nombre: "",
    correo: "",
    password: "", // por seguridad nunca se muestra la contraseña actual
  });
  const [errores, setErrores] = useState<Errores>({});
  const [errorGeneral, setErrorGeneral] = useState("");
  const [cargando, setCargando] = useState(editando);
  const [noEncontrado, setNoEncontrado] = useState(false);
  const [guardando, setGuardando] = useState(false);

  // Al editar, pedimos el usuario al backend (GET /api/usuarios/{id})
  useEffect(() => {
    if (!id) return;
    UsuarioService.getUsuarioById(Number(id))
      .then((u) =>
        setValores({
          run: u.run,
          tipoUsuario: u.tipoUsuario,
          nombre: u.nombre,
          correo: u.correo,
          password: "",
        }),
      )
      .catch(() => setNoEncontrado(true))
      .finally(() => setCargando(false));
  }, [id]);

  // Solo el administrador puede entrar a este formulario
  if (sesion?.tipoUsuario !== "administrador") {
    return <Navigate to="/admin" replace />;
  }

  if (editando && (cargando || noEncontrado)) {
    return (
      <>
        <EncabezadoAdmin
          titulo="Editar usuario"
          subtitulo={cargando ? "Cargando..." : "Usuario no encontrado."}
        />
        <Link to="/admin/usuarios" className="btn btn-outline-primary">
          Volver al listado
        </Link>
      </>
    );
  }

  // Reglas de cada campo. Al editar, la contraseña es opcional
  // (si se deja vacía se mantiene la actual).
  const reglas: Record<string, Regla[]> = {
    run: [
      { test: esRequerido, mensaje: "El RUN es obligatorio." },
      { test: (v) => tieneLargoMinimo(v, 7), mensaje: "Mínimo 7 caracteres." },
      { test: (v) => tieneLargoMaximo(v, 12), mensaje: "Máximo 12 caracteres." },
    ],
    nombre: [
      { test: esRequerido, mensaje: "El nombre es obligatorio." },
      { test: (v) => tieneLargoMaximo(v, 100), mensaje: "Máximo 100 caracteres." },
    ],
    correo: [
      { test: esRequerido, mensaje: "El correo es obligatorio." },
      { test: (v) => tieneLargoMaximo(v, 100), mensaje: "Máximo 100 caracteres." },
      { test: (v) => PATRON_CORREO.test(v), mensaje: "El correo no es válido." },
    ],
    password: [
      {
        test: (v) => editando || esRequerido(v),
        mensaje: "La contraseña es obligatoria.",
      },
      {
        test: (v) => !esRequerido(v) || tieneLargoMinimo(v, 4),
        mensaje: "Mínimo 4 caracteres.",
      },
      {
        test: (v) => !esRequerido(v) || tieneLargoMaximo(v, 20),
        mensaje: "Máximo 20 caracteres.",
      },
    ],
  };

  function cambiar(campo: string, valor: string) {
    setValores({ ...valores, [campo]: valor });
  }

  function validar(campo: string): boolean {
    const mensaje = validarCampo(valores[campo], reglas[campo]);
    setErrores((anteriores) => ({ ...anteriores, [campo]: mensaje }));
    return mensaje === "";
  }

  const opcionesTipo = [
    { valor: "", texto: "Selecciona un perfil" },
    { valor: "administrador", texto: "Administrador" },
    { valor: "vendedor", texto: "Vendedor" },
    { valor: "cliente", texto: "Cliente" },
  ];

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setErrorGeneral("");

    const resultados = Object.keys(reglas).map((campo) => validar(campo));
    if (!valores.tipoUsuario) {
      setErrorGeneral("Selecciona el tipo de usuario.");
      return;
    }
    if (!resultados.every((ok) => ok)) return;

    const datos = {
      run: valores.run.trim().toUpperCase(),
      nombre: valores.nombre.trim(),
      correo: valores.correo.trim(),
      tipoUsuario: valores.tipoUsuario as TipoUsuario,
      password: valores.password,
    };

    setGuardando(true);
    try {
      if (id) {
        await UsuarioService.updateUsuario(Number(id), datos); // PUT /api/usuarios/{id}
      } else {
        await UsuarioService.createUsuario(datos); // POST /api/usuarios
      }
      navigate("/admin/usuarios");
    } catch (error) {
      // El backend avisa, por ejemplo, si el correo o el RUN ya existen
      setErrorGeneral(mensajeDeError(error, "No se pudo guardar el usuario."));
      setGuardando(false);
    }
  }

  return (
    <>
      <EncabezadoAdmin
        titulo={editando ? "Editar usuario" : "Nuevo usuario"}
        subtitulo="Los campos marcados con * son obligatorios."
      >
        <Link to="/admin/usuarios" className="btn btn-outline-primary">
          Volver al listado
        </Link>
      </EncabezadoAdmin>

      {errorGeneral && <div className="alert alert-danger">{errorGeneral}</div>}

      <div className="card border-0 shadow-sm">
        <div className="card-body">
          <form className="formulario formulario--ancho" onSubmit={enviar} noValidate>
            <div className="formulario__fila">
              <Campo
                id="run"
                etiqueta="RUN *"
                valor={valores.run}
                alCambiar={(v) => cambiar("run", v)}
                alSalir={() => validar("run")}
                error={errores.run}
                ayuda="Ej: 19011022K"
                maxLength={12}
              />
              <Campo
                id="tipoUsuario"
                etiqueta="Tipo de usuario *"
                tipo="select"
                opciones={opcionesTipo}
                valor={valores.tipoUsuario}
                alCambiar={(v) => cambiar("tipoUsuario", v)}
              />
            </div>
            <Campo
              id="nombre"
              etiqueta="Nombre completo *"
              valor={valores.nombre}
              alCambiar={(v) => cambiar("nombre", v)}
              alSalir={() => validar("nombre")}
              error={errores.nombre}
              ayuda="Nombre y apellidos. Máximo 100 caracteres."
              maxLength={100}
            />
            <Campo
              id="correo"
              etiqueta="Correo *"
              tipo="email"
              valor={valores.correo}
              alCambiar={(v) => cambiar("correo", v)}
              alSalir={() => validar("correo")}
              error={errores.correo}
              maxLength={100}
            />
            <Campo
              id="password"
              etiqueta="Contraseña *"
              tipo="password"
              valor={valores.password}
              alCambiar={(v) => cambiar("password", v)}
              alSalir={() => validar("password")}
              error={errores.password}
              ayuda={
                editando
                  ? "Déjala vacía para mantener la contraseña actual."
                  : "Entre 4 y 20 caracteres."
              }
              maxLength={20}
            />
            <div className="d-flex flex-wrap gap-2">
              <Boton tipo="submit" desactivado={guardando}>
                Guardar usuario
              </Boton>
              <Link to="/admin/usuarios" className="btn btn-outline-primary">
                Cancelar
              </Link>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}

export default AdminUsuarioForm;
