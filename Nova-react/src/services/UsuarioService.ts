import type { TipoUsuario } from "../data/Usuario";
import api from "./api";

// Así viene un usuario desde el backend (UsuarioResponse de Java)
interface UsuarioApi {
  id: number;
  nombre: string;
  correo: string;
  rut: string;
  roles: string[]; // ej: ["ROLE_ADMIN"]
}

// Usuario tal como lo usa el panel de administración
export interface UsuarioAdmin {
  id: number;
  nombre: string;
  correo: string;
  run: string;
  tipoUsuario: TipoUsuario;
}

// Datos que se envían al crear o editar (UsuarioRequest de Java)
export interface DatosUsuario {
  nombre: string;
  correo: string;
  run: string;
  tipoUsuario: TipoUsuario;
  password: string; // al editar, vacío = mantener la contraseña actual
}

const ROL_POR_TIPO: Record<TipoUsuario, string> = {
  administrador: "ROLE_ADMIN",
  vendedor: "ROLE_VENDEDOR",
  cliente: "ROLE_CLIENTE",
};

function tipoDesdeRoles(roles: string[]): TipoUsuario {
  if (roles.includes("ROLE_ADMIN")) return "administrador";
  if (roles.includes("ROLE_VENDEDOR")) return "vendedor";
  return "cliente";
}

function desdeApi(u: UsuarioApi): UsuarioAdmin {
  return {
    id: u.id,
    nombre: u.nombre,
    correo: u.correo,
    run: u.rut,
    tipoUsuario: tipoDesdeRoles(u.roles),
  };
}

function haciaApi(d: DatosUsuario) {
  return {
    nombre: d.nombre,
    correo: d.correo,
    rut: d.run,
    password: d.password,
    rol: ROL_POR_TIPO[d.tipoUsuario],
  };
}

class UsuarioService {
  async getUsuarios(): Promise<UsuarioAdmin[]> {
    const respuesta = await api.get<UsuarioApi[]>("/usuarios");
    return respuesta.data.map(desdeApi);
  }

  async getUsuarioById(id: number): Promise<UsuarioAdmin> {
    const respuesta = await api.get<UsuarioApi>(`/usuarios/${id}`);
    return desdeApi(respuesta.data);
  }

  async createUsuario(datos: DatosUsuario): Promise<UsuarioAdmin> {
    const respuesta = await api.post<UsuarioApi>("/usuarios", haciaApi(datos));
    return desdeApi(respuesta.data);
  }

  async updateUsuario(id: number, datos: DatosUsuario): Promise<UsuarioAdmin> {
    const respuesta = await api.put<UsuarioApi>(`/usuarios/${id}`, haciaApi(datos));
    return desdeApi(respuesta.data);
  }

  async deleteUsuario(id: number): Promise<void> {
    await api.delete(`/usuarios/${id}`);
  }
}

export default new UsuarioService();
