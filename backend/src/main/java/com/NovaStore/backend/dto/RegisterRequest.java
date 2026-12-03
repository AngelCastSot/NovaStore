package com.NovaStore.backend.dto;

// <--- MODIFICAR los campos si personalizaste tu entidad Usuario
public record RegisterRequest(
 String nombre,
 String correo,
 String rut,
 String password
) {}

