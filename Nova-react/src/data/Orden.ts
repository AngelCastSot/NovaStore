// Un producto dentro del carrito
export interface ItemCarrito {
  id: number; // id del producto en la base de datos
  nombre: string;
  precio: number;
  imagen: string;
  cantidad: number;
  stock: number; // stock que había al agregarlo (el backend lo vuelve a revisar al comprar)
}

export type EstadoOrden = "pendiente" | "preparando" | "enviada" | "entregada";

export const ESTADOS_ORDEN: EstadoOrden[] = [
  "pendiente",
  "preparando",
  "enviada",
  "entregada",
];

// Una orden tal como la guarda el backend: solo ids (usuario y producto), no objetos.
// Cada orden tiene un único producto; si el carrito trae varios se crean varias órdenes.
export interface Orden {
  id: number;
  idUsuario: number;
  idProducto: number;
  cantidad: number;
  total: number; // lo calcula el servidor: precio x cantidad
  fecha: string; // fecha en formato ISO
  estado: EstadoOrden;
}
