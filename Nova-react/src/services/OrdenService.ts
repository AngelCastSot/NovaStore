import type { EstadoOrden, Orden } from "../data/Orden";
import api from "./api";

class OrdenService {
  async getAllOrdenes(): Promise<Orden[]> {
    const respuesta = await api.get<Orden[]>("/ordenes");
    return respuesta.data;
  }

  async getOrdenById(id: number): Promise<Orden> {
    const respuesta = await api.get<Orden>(`/ordenes/${id}`);
    return respuesta.data;
  }

  // Solo se mandan los ids y la cantidad: el total, la fecha y el estado los pone el servidor
  async createOrden(idUsuario: number, idProducto: number, cantidad: number): Promise<Orden> {
    const respuesta = await api.post<Orden>("/ordenes", { idUsuario, idProducto, cantidad });
    return respuesta.data;
  }

  async updateEstado(id: number, estado: EstadoOrden): Promise<Orden> {
    const respuesta = await api.put<Orden>(`/ordenes/${id}`, { estado });
    return respuesta.data;
  }

  async deleteOrden(id: number): Promise<void> {
    await api.delete(`/ordenes/${id}`);
  }
}

export default new OrdenService();
