package com.NovaStore.backend.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.NovaStore.backend.model.Producto;
import com.NovaStore.backend.repository.ProductoRepository;

@Service
public class ProductoService {

    @Autowired
    private ProductoRepository productoRepository;

    // REGLAS DE NEGOCIO
    // 1. Consulta de todos los elementos de tipo Producto que existan
    // en la BD
    public List<Producto> obtenerTodos(){
        return productoRepository.findAll();
    }

    // 2. Consulta un producto en la base de datos identificado por su id
    public Producto obtenerPorId(Long id){
        return productoRepository.findById(id).
            orElseThrow(()-> new RuntimeException("Producto no encontrado con id: " + id));
    }

    // 3. Guarda un registro de la clase Producto en la BD (y recibe posterior confirmacion)
    public Producto guardar(Producto producto){

        // Si no ingrese un producto existente, lanzo excepcion
        if(producto == null)
            throw new IllegalArgumentException("El producto no puede ser nulo");

        // Si el nombre del producto no es válido, lanzo excepcion
        if(producto.getNombre() == null || producto.getNombre().trim().isEmpty())
            throw new IllegalArgumentException("El nombre del producto no puede ser nulo ni vacío");

        // Si el precio es nulo o negativo (inválido), lanzo excepcion
        // (el precio 0 se permite: la tienda lo muestra como "Gratis")
        if(producto.getPrecio() == null || producto.getPrecio() < 0f)
            throw new IllegalArgumentException("El precio del producto no puede ser nulo ni negativo");

        // Si la imagen no está correctamente asociada (es inválida), lanzo excepcion
        if(producto.getUrlImagen() == null || producto.getUrlImagen().trim().isEmpty())
            throw new IllegalArgumentException("La direccion URL de la imagen del producto no puede ser nula ni vacía");

        // El código es opcional, pero si viene no puede repetirse
        if(producto.getCodigo() != null && !producto.getCodigo().trim().isEmpty()
            && productoRepository.findByCodigo(producto.getCodigo().trim()).isPresent())
            throw new IllegalArgumentException("Ya existe otro producto con ese código");

        // Si no viene stock parte en cero, y no puede ser negativo
        if(producto.getStock() == null)
            producto.setStock(0);
        if(producto.getStock() < 0)
            throw new IllegalArgumentException("El stock no puede ser negativo");

        // El id lo genera la BD (Swagger manda "id": 0 y eso causaba un error 500)
        producto.setId(null);

        // Si está todo ok, guardamos el producto en la BD
        return productoRepository.save(producto);
    }

    // 4. Actualizacion de un producto previamente guardado en al BD
    public Producto actualizar(Long id, Producto nuevosDatos){

        // Primero nos aseguramos que el producto a actualizar 
        // exista en la BD
        Producto producto = obtenerPorId(id);

        // Si hay una modificacion en el nombre, lo guardo en el producto que
        // encontré en la BD
        if(nuevosDatos.getNombre() != null && nuevosDatos.getNombre().trim().isEmpty() == false)
            producto.setNombre(nuevosDatos.getNombre());

        // Si hay una modificacion en la descripcion del producto, 
        // la guardo en el producto que encontré en la BD
        if(nuevosDatos.getDescripcion() != null && nuevosDatos.getDescripcion().trim().isEmpty() == false)
            producto.setDescripcion(nuevosDatos.getDescripcion());

        // Si hay una modificacion en el precio, lo guardo en el producto que
        // encontré en la BD
        if(nuevosDatos.getPrecio() != null && nuevosDatos.getPrecio() >= 0f)
            producto.setPrecio(nuevosDatos.getPrecio());

        // Si hay una modificacion en la dirección URL del producto, 
        // la guardo en el producto que encontré en la BD
        if(nuevosDatos.getUrlImagen() != null && nuevosDatos.getUrlImagen().trim().isEmpty() == false)
            producto.setUrlImagen(nuevosDatos.getUrlImagen());

        // Texto alternativo de la imagen, código, categoría y stock:
        // se actualizan solo si vienen en la petición
        if(nuevosDatos.getAltImagen() != null && nuevosDatos.getAltImagen().trim().isEmpty() == false)
            producto.setAltImagen(nuevosDatos.getAltImagen());

        if(nuevosDatos.getCodigo() != null && nuevosDatos.getCodigo().trim().isEmpty() == false){
            // No puede repetirse con el código de OTRO producto
            productoRepository.findByCodigo(nuevosDatos.getCodigo().trim()).ifPresent(otro -> {
                if(!otro.getId().equals(id))
                    throw new IllegalArgumentException("Ya existe otro producto con ese código");
            });
            producto.setCodigo(nuevosDatos.getCodigo().trim());
        }

        if(nuevosDatos.getCategoria() != null && nuevosDatos.getCategoria().trim().isEmpty() == false)
            producto.setCategoria(nuevosDatos.getCategoria());

        if(nuevosDatos.getStock() != null && nuevosDatos.getStock() >= 0)
            producto.setStock(nuevosDatos.getStock());

        if(nuevosDatos.getStockCritico() != null && nuevosDatos.getStockCritico() >= 0)
            producto.setStockCritico(nuevosDatos.getStockCritico());

        // Si ya estoy listo con las modificaciones indicadas,
        // guardo el producto que existía en la BD con los nuevos datos
        return productoRepository.save(producto);
    }

    // 5. Eliminación de un producto segun su id
    public void eliminar(Long id){
        // Si busco si existe el producto y no está, lanzo excepcion
        if(productoRepository.existsById(id) == false)
            throw new RuntimeException("Producto no encontrado con id: " + id);

        // Si encontré, lo elimino
        productoRepository.deleteById(id);
    }    
}
