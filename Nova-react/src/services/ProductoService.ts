import type { Producto } from "../data/Producto";
import api from "./api";

// Así viene un producto desde el backend (clase Producto de Java)
interface ProductoApi {
  id: number;
  codigo: string | null;
  nombre: string;
  descripcion: string | null;
  precio: number;
  urlImagen: string;
  altImagen: string | null;
  stock: number | null;
  stockCritico: number | null;
  categoria: string | null;
}

// Del formato del backend al formato que usa el frontend
function desdeApi(p: ProductoApi): Producto {
  return {
    id: p.id,
    codigo: p.codigo ?? "",
    nombre: p.nombre,
    descripcion: p.descripcion ?? "",
    precio: p.precio,
    stock: p.stock ?? 0,
    stockCritico: p.stockCritico,
    categoria: p.categoria ?? "",
    imagen: p.urlImagen,
  };
}

// Del formato del frontend al que espera el backend
function haciaApi(p: Omit<Producto, "id">) {
  return {
    codigo: p.codigo,
    nombre: p.nombre,
    descripcion: p.descripcion,
    precio: p.precio,
    urlImagen: p.imagen,
    altImagen: p.nombre,
    stock: p.stock,
    stockCritico: p.stockCritico,
    categoria: p.categoria,
  };
}

// Mismo esquema que BookService de la guía: un método por cada endpoint del CRUD
class ProductoService {
  async getAllProductos(): Promise<Producto[]> {
    const respuesta = await api.get<ProductoApi[]>("/productos");
    return respuesta.data.map(desdeApi);
  }

  async getProductoById(id: number): Promise<Producto> {
    const respuesta = await api.get<ProductoApi>(`/productos/${id}`);
    return desdeApi(respuesta.data);
  }

  async createProducto(producto: Omit<Producto, "id">): Promise<Producto> {
    const respuesta = await api.post<ProductoApi>("/productos", haciaApi(producto));
    return desdeApi(respuesta.data);
  }

  async updateProducto(id: number, producto: Omit<Producto, "id">): Promise<Producto> {
    const respuesta = await api.put<ProductoApi>(`/productos/${id}`, haciaApi(producto));
    return desdeApi(respuesta.data);
  }

  async deleteProducto(id: number): Promise<void> {
    await api.delete(`/productos/${id}`);
  }
}

export default new ProductoService();
