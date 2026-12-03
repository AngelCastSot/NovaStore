package com.NovaStore.backend.dto;

public record LoginRequest(
 String correo, // <--- MODIFICAR si el identificador es email o username
 String password
) {}


