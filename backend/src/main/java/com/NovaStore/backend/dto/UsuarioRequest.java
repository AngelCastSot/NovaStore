package com.NovaStore.backend.dto;

// Datos que manda el panel de administración para crear o editar un usuario.
// "rol" es uno de: ROLE_CLIENTE, ROLE_VENDEDOR, ROLE_ADMIN
// En una edición, "password" puede venir vacío para dejar la contraseña actual.
public record UsuarioRequest(
        String nombre,
        String correo,
        String rut,
        String password,
        String rol
) {}
