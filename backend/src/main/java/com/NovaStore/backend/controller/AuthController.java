package com.NovaStore.backend.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody; // ¡SIEMPRE de Spring, NO de Swagger!
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.NovaStore.backend.dto.AuthResponse;
import com.NovaStore.backend.dto.LoginRequest;
import com.NovaStore.backend.dto.RegisterRequest;
import com.NovaStore.backend.service.AuthService;
@RestController
@RequestMapping("/api/auth")
@Tag(name = "Autenticación", description = "Registro e inicio de sesión con JWT")
public class AuthController {
 private final AuthService authService;
 public AuthController(AuthService authService) {
 this.authService = authService;
 }
 @PostMapping("/register")
 @Operation(summary = "Registrar nuevo usuario", description = "Crea un usuario con rol por defecto y devuelve su JWT.")
 public ResponseEntity<AuthResponse> registrar(@RequestBody RegisterRequest request) {
 return ResponseEntity.status(HttpStatus.CREATED).body(authService.registrar(request));
 }
 @PostMapping("/login")
 @Operation(summary = "Iniciar sesión", description = "Valida credenciales y devuelve un token JWT.")
 public ResponseEntity<AuthResponse> login(@RequestBody LoginRequest request) {
 return ResponseEntity.ok(authService.login(request));
 }
}
