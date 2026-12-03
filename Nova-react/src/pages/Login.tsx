import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import Boton from "../components/Boton";
import Campo from "../components/Campo";
import Contenedor from "../components/Contenedor";
import type { Sesion } from "../data/Usuario";
import { mensajeDeError } from "../services/api";
import AuthService from "../services/AuthService";
import {
  esRequerido,
  tieneLargoMaximo,
  validarCampo,
  type Errores,
  type Regla,
} from "../validaciones";

// En el login solo se revisa que los datos estén escritos:
// el backend es quien decide si el correo y la contraseña son correctos.
const REGLAS: Record<string, Regla[]> = {
  correo: [
    { test: esRequerido, mensaje: "Escribe tu correo." },
    { test: (v) => tieneLargoMaximo(v, 100), mensaje: "Máximo 100 caracteres." },
    {
      test: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
      mensaje: "Escribe un correo válido.",
    },
  ],
  password: [{ test: esRequerido, mensaje: "Escribe tu contraseña." }],
};

interface Props {
  iniciarSesion: (sesion: Sesion) => void;
}

function Login({ iniciarSesion }: Props) {
  const navigate = useNavigate();
  const [parametros] = useSearchParams(); // lee lo que viene después del "?" en la dirección

  const [valores, setValores] = useState<Record<string, string>>({
    correo: "",
    password: "",
  });
  const [errores, setErrores] = useState<Errores>({});
  const [errorLogin, setErrorLogin] = useState("");
  const [enviando, setEnviando] = useState(false);

  function cambiar(campo: string, valor: string) {
    setValores({ ...valores, [campo]: valor });
  }

  // Valida un campo y guarda su mensaje de error. Devuelve true si está bien.
  function validar(campo: string): boolean {
    const mensaje = validarCampo(valores[campo], REGLAS[campo]);
    setErrores((anteriores) => ({ ...anteriores, [campo]: mensaje }));
    return mensaje === "";
  }

  async function enviar(e: React.FormEvent) {
    e.preventDefault(); // evita que el formulario recargue la página
    setErrorLogin("");

    const correoOk = validar("correo");
    const passwordOk = validar("password");
    if (!correoOk || !passwordOk) return;

    setEnviando(true);
    try {
      // El backend revisa las credenciales y responde con el token JWT
      const nuevaSesion = await AuthService.login(
        valores.correo.trim().toLowerCase(),
        valores.password,
      );
      iniciarSesion(nuevaSesion);

      // A dónde vamos después de ingresar
      if (parametros.get("redirect") === "carrito") navigate("/carrito");
      else if (nuevaSesion.tipoUsuario !== "cliente") navigate("/admin");
      else navigate("/");
    } catch (error) {
      setErrorLogin(
        mensajeDeError(
          error,
          "Correo o contraseña incorrectos. Revisa los datos e inténtalo otra vez.",
        ),
      );
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Contenedor clase="container py-5">
      <div className="row justify-content-center">
        <div className="col-12 col-md-8 col-lg-5">
          <h1 className="h3 mb-1">Ingresar</h1>
          <p className="mb-4">Entra con tu cuenta para finalizar tus compras.</p>

          {errorLogin && <div className="alert alert-danger">{errorLogin}</div>}

          <form className="formulario" onSubmit={enviar} noValidate>
            <Campo
              id="correo"
              etiqueta="Correo"
              tipo="email"
              valor={valores.correo}
              alCambiar={(v) => cambiar("correo", v)}
              alSalir={() => validar("correo")}
              error={errores.correo}
              maxLength={100}
              autoComplete="username"
            />
            <Campo
              id="password"
              etiqueta="Contraseña"
              tipo="password"
              valor={valores.password}
              alCambiar={(v) => cambiar("password", v)}
              alSalir={() => validar("password")}
              error={errores.password}
              autoComplete="current-password"
            />
            <div>
              <Boton tipo="submit" desactivado={enviando}>
                {enviando ? "Ingresando..." : "Ingresar"}
              </Boton>
            </div>
          </form>

          <p className="mt-3 mb-0">
            ¿No tienes cuenta? <Link to="/registro">Crea una aquí</Link>.
          </p>

          <div className="card mt-4 border-0 bg-white shadow-sm">
            <div className="card-body small">
              <p className="fw-semibold mb-2">Cuentas de prueba</p>
              <p className="mb-1">admin@novastore.cl / admin123</p>
              <p className="mb-0">vendedor@novastore.cl / vendedor123</p>
            </div>
          </div>
        </div>
      </div>
    </Contenedor>
  );
}

export default Login;
