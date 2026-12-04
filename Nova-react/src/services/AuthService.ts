import type { Sesion, TipoUsuario } from "../data/Usuario";
import api from "./api";

// Respuesta del backend en /auth/login (clase AuthResponse de Java)
interface AuthResponse {
  token: string;
  id: number;
  nombre: string;
  correo: string;
  roles: string[]; // ej: ["ROLE_ADMIN"]
}

// Datos que pide el backend para registrar (clase RegisterRequest de Java)
export interface DatosRegistro {
  nombre: string;
  correo: string;
  rut: string;
  password: string;
}

// Los roles del backend (ROLE_...) se traducen a los tipos de usuario del frontend
function tipoDesdeRoles(roles: string[]): TipoUsuario {
  if (roles.includes("ROLE_ADMIN")) return "administrador";
  if (roles.includes("ROLE_VENDEDOR")) return "vendedor";
  return "cliente";
}

class AuthService {
  // Devuelve la sesión lista para guardar (con el token JWT incluido)
  async login(correo: string, password: string): Promise<Sesion> {
    const respuesta = await api.post<AuthResponse>("/auth/login", { correo, password });
    const datos = respuesta.data;
    return {
      id: datos.id,
      nombre: datos.nombre,
      correo: datos.correo,
      tipoUsuario: tipoDesdeRoles(datos.roles),
      token: datos.token,
    };
  }

  // El backend crea la cuenta siempre con rol CLIENTE
  async register(datos: DatosRegistro): Promise<void> {
    await api.post("/auth/register", datos);
  }
}

export default new AuthService();
