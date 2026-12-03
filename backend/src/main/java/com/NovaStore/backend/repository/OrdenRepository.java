package com.NovaStore.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.NovaStore.backend.model.Orden;

@Repository
public interface OrdenRepository extends JpaRepository<Orden, Long> {
    // Spring arma la consulta solo por el nombre del método
    List<Orden> findByIdUsuario(Long idUsuario);
}
