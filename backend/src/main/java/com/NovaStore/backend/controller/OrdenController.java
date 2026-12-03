package com.NovaStore.backend.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.NovaStore.backend.model.Orden;
import com.NovaStore.backend.service.OrdenService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/api/ordenes")
@Tag(name = "Órdenes", description = "Operaciones de las órdenes de compra")
public class OrdenController {

    @Autowired
    private OrdenService ordenService;

    @GetMapping
    @Operation(summary = "Listar todas las órdenes")
    public List<Orden> listarOrdenes() {
        return ordenService.obtenerTodas();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Obtener una orden por su ID")
    public Orden obtenerPorId(@PathVariable Long id) {
        return ordenService.obtenerPorId(id);
    }

    @GetMapping("/usuario/{idUsuario}")
    @Operation(summary = "Listar las órdenes de un usuario")
    public List<Orden> obtenerPorUsuario(@PathVariable Long idUsuario) {
        return ordenService.obtenerPorUsuario(idUsuario);
    }

    @PostMapping
    @Operation(
        summary = "Crear una orden",
        description = "Recibe idUsuario, idProducto y cantidad. El total, la fecha y el estado los calcula el servidor"
    )
    public Orden crearOrden(@RequestBody Orden orden) {
        return ordenService.crear(orden);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Cambiar el estado de una orden", description = "Solo se usa el campo estado del JSON")
    public Orden actualizarOrden(@PathVariable Long id, @RequestBody Orden nuevosDatos) {
        return ordenService.actualizar(id, nuevosDatos);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Eliminar una orden por su ID")
    public void eliminarOrden(@PathVariable Long id) {
        ordenService.eliminar(id);
    }
}