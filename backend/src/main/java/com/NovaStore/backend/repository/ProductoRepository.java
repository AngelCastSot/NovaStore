package com.NovaStore.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.NovaStore.backend.model.Producto;


@Repository
public interface ProductoRepository extends JpaRepository<Producto, Long>{
       // Se conecta directamente a la BD y genera la consultas pertinentes
}
