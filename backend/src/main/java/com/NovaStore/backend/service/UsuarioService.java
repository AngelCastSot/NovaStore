package com.NovaStore.backend.service;

import java.util.List;
import java.util.Set;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.NovaStore.backend.dto.UsuarioRequest;
import com.NovaStore.backend.dto.UsuarioResponse;
import com.NovaStore.backend.model.Rol;
import com.NovaStore.backend.model.Usuario;
import com.NovaStore.backend.repository.RolRepository;
import com.NovaStore.backend.repository.UsuarioRepository;

// CRUD de usuarios para el panel de administración (solo ADMIN, ver SecurityConfig)
@Service
public class UsuarioService {

    private static final Set<String> ROLES_VALIDOS =
            Set.of("ROLE_CLIENTE", "ROLE_VENDEDOR", "ROLE_ADMIN");

    private final UsuarioRepository usuarioRepository;
    private final RolRepository rolRepository;
    private final PasswordEncoder passwordEncoder;

    public UsuarioService(UsuarioRepository usuarioRepository,
                          RolRepository rolRepository,
                          PasswordEncoder passwordEncoder) {
        this.usuarioRepository = usuarioRepository;
        this.rolRepository = rolRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // 1. Listar todos los usuarios
    public List<UsuarioResponse> listar() {
        return usuarioRepository.findAll().stream().map(this::aRespuesta).toList();
    }

    // 2. Buscar un usuario por id
    public UsuarioResponse obtener(Long id) {
        return aRespuesta(buscar(id));
    }

    // 3. Crear un usuario (la contraseña se guarda con BCrypt)
    public UsuarioResponse crear(UsuarioRequest request) {
        validarDatos(request);
        if (request.password() == null || request.password().isBlank())
            throw new IllegalArgumentException("La contraseña es obligatoria");
        if (request.password().length() < 4)
            throw new IllegalArgumentException("La contraseña debe tener al menos 4 caracteres");

        String correo = request.correo().trim();
        String rut = request.rut().trim().toUpperCase();
        if (usuarioRepository.existsByCorreo(correo))
            throw new IllegalArgumentException("El correo ya está registrado.");
        if (usuarioRepository.existsByRut(rut))
            throw new IllegalArgumentException("El RUT ya está registrado.");

        Usuario usuario = new Usuario(
                request.nombre().trim(), correo, rut, passwordEncoder.encode(request.password()));
        usuario.getRoles().add(buscarRol(request.rol()));
        return aRespuesta(usuarioRepository.save(usuario));
    }

    // 4. Actualizar un usuario. Si la contraseña viene vacía se mantiene la actual.
    //    correoActual es el correo de quien hace la petición (sale del token).
    public UsuarioResponse actualizar(Long id, UsuarioRequest request, String correoActual) {
        Usuario usuario = buscar(id);
        validarDatos(request);

        String correo = request.correo().trim();
        String rut = request.rut().trim().toUpperCase();
        usuarioRepository.findByCorreo(correo)
                .filter(otro -> !otro.getId().equals(id))
                .ifPresent(otro -> { throw new IllegalArgumentException("El correo ya está registrado."); });
        usuarioRepository.findByRut(rut)
                .filter(otro -> !otro.getId().equals(id))
                .ifPresent(otro -> { throw new IllegalArgumentException("El RUT ya está registrado."); });

        // Un administrador no puede quitarse a sí mismo el rol de administrador
        boolean esElMismo = usuario.getCorreo().equals(correoActual);
        if (esElMismo && !"ROLE_ADMIN".equals(request.rol()))
            throw new IllegalArgumentException("No puedes quitarte tu propio rol de administrador");

        usuario.setNombre(request.nombre().trim());
        usuario.setCorreo(correo);
        usuario.setRut(rut);
        if (request.password() != null && !request.password().isBlank()) {
            if (request.password().length() < 4)
                throw new IllegalArgumentException("La contraseña debe tener al menos 4 caracteres");
            usuario.setPassword(passwordEncoder.encode(request.password()));
        }
        usuario.getRoles().clear();
        usuario.getRoles().add(buscarRol(request.rol()));
        return aRespuesta(usuarioRepository.save(usuario));
    }

    // 5. Eliminar un usuario (nadie puede eliminar su propia cuenta)
    public void eliminar(Long id, String correoActual) {
        Usuario usuario = buscar(id);
        if (usuario.getCorreo().equals(correoActual))
            throw new IllegalArgumentException("No puedes eliminar tu propia cuenta");
        usuarioRepository.delete(usuario);
    }

    // ---------- Ayudas internas ----------
    private Usuario buscar(Long id) {
        return usuarioRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado con id " + id));
    }

    private Rol buscarRol(String nombre) {
        return rolRepository.findByNombre(nombre)
                .orElseThrow(() -> new RuntimeException("Rol " + nombre + " no encontrado en la base de datos."));
    }

    private void validarDatos(UsuarioRequest request) {
        if (request == null)
            throw new IllegalArgumentException("Debe enviar los datos del usuario");
        if (request.nombre() == null || request.nombre().isBlank())
            throw new IllegalArgumentException("El nombre es obligatorio");
        if (request.correo() == null || request.correo().isBlank())
            throw new IllegalArgumentException("El correo es obligatorio");
        if (request.rut() == null || request.rut().isBlank())
            throw new IllegalArgumentException("El RUT es obligatorio");
        if (request.rol() == null || !ROLES_VALIDOS.contains(request.rol()))
            throw new IllegalArgumentException("El rol debe ser ROLE_CLIENTE, ROLE_VENDEDOR o ROLE_ADMIN");
    }

    private UsuarioResponse aRespuesta(Usuario u) {
        List<String> roles = u.getRoles().stream().map(Rol::getNombre).toList();
        return new UsuarioResponse(u.getId(), u.getNombre(), u.getCorreo(), u.getRut(), roles);
    }
}
