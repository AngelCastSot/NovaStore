package com.NovaStore.backend.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.NovaStore.backend.model.Orden;
import com.NovaStore.backend.model.Producto;
import com.NovaStore.backend.repository.OrdenRepository;
import com.NovaStore.backend.repository.ProductoRepository;
import com.NovaStore.backend.repository.UsuarioRepository;

@Service
public class OrdenService {

    @Autowired
    private OrdenRepository ordenRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private ProductoRepository productoRepository;

    private static final List<String> ESTADOS = List.of("pendiente", "preparando", "enviada", "entregada");

    // 1. Todas las órdenes
    public List<Orden> obtenerTodas() {
        return ordenRepository.findAll();
    }

    // 2. Una orden por su id
    public Orden obtenerPorId(Long id) {
        return ordenRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Orden no encontrada con id: " + id));
    }

    // 3. Las órdenes de un usuario
    public List<Orden> obtenerPorUsuario(Long idUsuario) {
        return ordenRepository.findByIdUsuario(idUsuario);
    }

    // 4. Crear una orden a partir del id de usuario, el id de producto y la cantidad
    @Transactional
    public Orden crear(Orden orden) {

        if (orden == null)
            throw new IllegalArgumentException("La orden no puede ser nula");

        // El usuario tiene que existir
        if (orden.getIdUsuario() == null || !usuarioRepository.existsById(orden.getIdUsuario()))
            throw new RuntimeException("Usuario no encontrado con id: " + orden.getIdUsuario());

        // El producto tiene que existir (lo buscamos para sacar su precio)
        if (orden.getIdProducto() == null)
            throw new IllegalArgumentException("Debes indicar el id del producto");
        Producto producto = productoRepository.findById(orden.getIdProducto())
            .orElseThrow(() -> new RuntimeException("Producto no encontrado con id: " + orden.getIdProducto()));

        // La cantidad debe ser positiva
        if (orden.getCantidad() == null || orden.getCantidad() <= 0)
            throw new IllegalArgumentException("La cantidad debe ser mayor a cero");

        // Debe haber stock suficiente (un producto sin stock registrado cuenta como 0)
        int stockActual = producto.getStock() == null ? 0 : producto.getStock();
        if (stockActual < orden.getCantidad())
            throw new IllegalArgumentException("Solo quedan " + stockActual + " unidades de " + producto.getNombre());

        // Estos datos NO los manda el cliente, los pone el servidor
        orden.setId(null); // Swagger manda "id": 0 y eso causaría un error
        orden.setTotal(producto.getPrecio() * orden.getCantidad());
        orden.setFecha(LocalDateTime.now());
        orden.setEstado("pendiente");
        Orden guardada = ordenRepository.save(orden);

        // Descontamos del stock lo que se vendió
        producto.setStock(stockActual - orden.getCantidad());
        productoRepository.save(producto);

        return guardada;
    }

    // 5. Cambiar el estado de una orden (solo se modifica el estado)
    public Orden actualizar(Long id, Orden nuevosDatos) {
        Orden orden = obtenerPorId(id);

        if (nuevosDatos.getEstado() == null || !ESTADOS.contains(nuevosDatos.getEstado()))
            throw new IllegalArgumentException("Estado inválido. Usa: pendiente, preparando, enviada o entregada");

        orden.setEstado(nuevosDatos.getEstado());
        return ordenRepository.save(orden);
    }

    // 6. Eliminar una orden
    public void eliminar(Long id) {
        if (!ordenRepository.existsById(id))
            throw new RuntimeException("Orden no encontrada con id: " + id);
        ordenRepository.deleteById(id);
    }
}
