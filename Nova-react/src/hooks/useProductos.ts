import { useCallback, useEffect, useState } from "react";
import type { Producto } from "../data/Producto";
import { mensajeDeError } from "../services/api";
import ProductoService from "../services/ProductoService";

// Pide la lista de productos al backend y entrega el estado de la carga.
// Lo usan todas las páginas que muestran productos (inicio, catálogo, panel admin).
export function useProductos() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const recargar = useCallback(() => {
    return ProductoService.getAllProductos()
      .then((lista) => {
        setProductos(lista);
        setError("");
      })
      .catch((e) => setError(mensajeDeError(e, "No se pudieron cargar los productos.")))
      .finally(() => setCargando(false));
  }, []);

  useEffect(() => {
    recargar();
  }, [recargar]);

  return { productos, cargando, error, recargar };
}
