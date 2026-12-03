// Tipo de dato de un producto (cada propiedad con su tipo)
// Los productos ya no viven en el navegador: están en la base de datos
// y se piden al backend (ver src/services/ProductoService.ts).
export interface Producto {
  id: number; // lo genera la base de datos
  codigo: string;
  nombre: string;
  descripcion: string;
  precio: number; // en pesos chilenos; si es 0 se muestra "Gratis"
  stock: number;
  stockCritico: number | null; // cuando el stock llega a este número se avisa
  categoria: string; // id de la categoría
  imagen: string; // ruta dentro de /public/img/
}

export interface Categoria {
  id: string;
  nombre: string;
}

export const CATEGORIAS: Categoria[] = [
  { id: "audio", nombre: "Audio" },
  { id: "computacion", nombre: "Computación" },
  { id: "hogar-inteligente", nombre: "Hogar Inteligente" },
  { id: "gaming", nombre: "Gaming" },
  { id: "wearables", nombre: "Wearables" },
];

// Imágenes que se pueden elegir en el formulario de productos del panel admin
export const IMAGENES_PRODUCTO = [
  { valor: "productos/audifonos.png", texto: "Audífonos" },
  { valor: "productos/parlante.png", texto: "Parlante" },
  { valor: "productos/mouse.png", texto: "Mouse" },
  { valor: "productos/teclado.png", texto: "Teclado" },
  { valor: "productos/lampara.png", texto: "Lámpara" },
  { valor: "productos/enchufe.png", texto: "Enchufe inteligente" },
  { valor: "productos/mando.png", texto: "Control gamer" },
  { valor: "productos/silla.png", texto: "Silla gamer" },
  { valor: "productos/smartwatch.png", texto: "Smartwatch" },
  { valor: "productos/pulsera.png", texto: "Pulsera fitness" },
];
