package com.NovaStore.backend.config;

import java.util.Map;
import java.util.Objects;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

// Convierte los errores del backend en respuestas JSON {"error": "mensaje"}
// con el código HTTP correcto, para que React pueda mostrar el mensaje al usuario.
@RestControllerAdvice
public class GlobalExceptionHandler {

    // Datos inválidos: correo repetido, precio negativo, stock insuficiente...  -> 400
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, String>> manejarDatosInvalidos(IllegalArgumentException ex) {
        return responder(HttpStatus.BAD_REQUEST, ex.getMessage());
    }

    // Login con correo o contraseña incorrectos -> 401
    @ExceptionHandler(BadCredentialsException.class)
    public ResponseEntity<Map<String, String>> manejarCredenciales(BadCredentialsException ex) {
        return responder(HttpStatus.UNAUTHORIZED, "Correo o contraseña incorrectos.");
    }

    // "Producto no encontrado...", "Orden no encontrada..." -> 404.
    // Cualquier otro error se vuelve a lanzar para que Spring lo trate como siempre
    // (por ejemplo, un JSON mal escrito sigue respondiendo 400).
    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<Map<String, String>> manejarOtros(RuntimeException ex) {
        String mensaje = ex.getMessage();
        if (mensaje != null && mensaje.contains("no encontrad")) {
            return responder(HttpStatus.NOT_FOUND, mensaje);
        }
        throw ex;
    }

    private ResponseEntity<Map<String, String>> responder(HttpStatus estado, String mensaje) {
        return ResponseEntity.status(estado)
                .body(Map.of("error", Objects.requireNonNullElse(mensaje, "Ocurrió un error.")));
    }
}
