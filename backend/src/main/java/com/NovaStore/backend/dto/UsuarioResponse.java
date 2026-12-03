package com.NovaStore.backend.dto;

import java.util.List;

// Lo que devuelve la API de usuarios. Nunca incluye la contraseña.
public record UsuarioResponse(
        Long id,
        String nombre,
        String correo,
        String rut,
        List<String> roles
) {}
