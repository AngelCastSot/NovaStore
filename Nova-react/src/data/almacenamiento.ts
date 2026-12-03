// Aquí se guardan y leen datos en el localStorage del navegador.
// Los productos y las órdenes ya NO se guardan aquí: viven en la base de datos
// y se piden al backend. Solo quedan el carrito, la sesión (con su token)
// y la lista de usuarios que usa el panel de administración.

import { USUARIOS_INICIALES, type Usuario, type Sesion } from "./Usuario";
import type { ItemCarrito } from "./Orden";

const CLAVES = {
  carrito: "novastore_carrito",
  usuarios: "novastore_usuarios",
  sesion: "novastore_sesion",
};

// Lee un dato del localStorage. Si no existe, devuelve el valor por defecto.
function leer<T>(clave: string, valorPorDefecto: T): T {
  const texto = localStorage.getItem(clave);
  if (texto === null) return valorPorDefecto;
  try {
    return JSON.parse(texto) as T;
  } catch {
    return valorPorDefecto;
  }
}

// Guarda un dato convirtiéndolo a texto (JSON)
function guardar(clave: string, valor: unknown) {
  localStorage.setItem(clave, JSON.stringify(valor));
}

// ---------- Usuarios (panel admin) ----------
export function obtenerUsuarios(): Usuario[] {
  return leer(CLAVES.usuarios, USUARIOS_INICIALES);
}
export function guardarUsuarios(usuarios: Usuario[]) {
  guardar(CLAVES.usuarios, usuarios);
}

// ---------- Carrito ----------
export function obtenerCarrito(): ItemCarrito[] {
  // Descartamos productos guardados por la versión anterior (sus ids eran texto, ej. "P001")
  return leer<ItemCarrito[]>(CLAVES.carrito, []).filter(
    (item) => typeof item.id === "number",
  );
}
export function guardarCarrito(carrito: ItemCarrito[]) {
  guardar(CLAVES.carrito, carrito);
}

// ---------- Sesión ----------
export function obtenerSesion(): Sesion | null {
  const sesion = leer<Sesion | null>(CLAVES.sesion, null);
  // Una sesión sin token es de la versión anterior y no sirve con el backend
  return sesion && sesion.token ? sesion : null;
}
export function guardarSesion(sesion: Sesion | null) {
  if (sesion === null) {
    localStorage.removeItem(CLAVES.sesion);
  } else {
    guardar(CLAVES.sesion, sesion);
  }
}
