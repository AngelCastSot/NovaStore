import axios from "axios";
import { obtenerSesion } from "../data/almacenamiento";

// Dirección del backend Spring Boot (puerto 4040 en application.properties)
export const BASE_URL = "http://localhost:4040/api";

const api = axios.create({ baseURL: BASE_URL });

// Antes de cada petición: si hay una sesión iniciada, agregamos el token JWT.
// Así el backend sabe quién eres y qué rol tienes (cliente, vendedor o administrador).
api.interceptors.request.use((config) => {
  const sesion = obtenerSesion();
  if (sesion) {
    config.headers.Authorization = "Bearer " + sesion.token;
  }
  return config;
});

// Saca el mensaje de error que manda el backend ({ "error": "..." }) para mostrarlo en pantalla
export function mensajeDeError(error: unknown, porDefecto: string): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return "No se pudo conectar con el servidor. ¿Está encendido el backend?";
    }
    const mensaje = (error.response.data as { error?: string } | undefined)?.error;
    if (mensaje) return mensaje;
    if (error.response.status === 403) {
      return "No tienes permiso para realizar esta acción. Inicia sesión con otra cuenta.";
    }
  }
  return porDefecto;
}

export default api;
