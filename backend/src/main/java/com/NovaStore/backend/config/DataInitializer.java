package com.NovaStore.backend.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import com.NovaStore.backend.model.Rol;
import com.NovaStore.backend.repository.RolRepository;

// [FASE 5] Descomentar estos 3 imports cuando Spring Security esté configurado
import com.NovaStore.backend.model.Usuario;
import com.NovaStore.backend.repository.UsuarioRepository;
import org.springframework.security.crypto.password.PasswordEncoder;

@Component
public class DataInitializer implements CommandLineRunner {

    private final RolRepository rolRepository;

    // [FASE 5] Descomentar estos 2 atributos
    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    // [FASE 1] Comentar este constructor al pasar a la Fase 5
    // public DataInitializer(RolRepository rolRepository) {
        //this.rolRepository = rolRepository;
    //}

    // [FASE 5] Descomentar este constructor (y comentar el de arriba)
    
    public DataInitializer(
            RolRepository rolRepository,
            UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.rolRepository = rolRepository;
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
    }
    

    @Override
    public void run(String... args) {
        // <--- MODIFICAR si tu proyecto usa otros roles (siempre con prefijo ROLE_)
        crearRolSiNoExiste("ROLE_CLIENTE");
        Rol rolVendedor = crearRolSiNoExiste("ROLE_VENDEDOR");
        Rol rolAdmin = crearRolSiNoExiste("ROLE_ADMIN");
        

        // [FASE 5] Descomentar este bloque para crear el usuario ADMIN de prueba
        
        if (!usuarioRepository.existsByCorreo("admin@novastore.cl")) {
            Usuario admin = new Usuario(
                    "Administrador",
                    "admin@novastore.cl",
                    "11111111-1",
                    passwordEncoder.encode("admin123")
            );
            admin.getRoles().add(rolAdmin);
            usuarioRepository.save(admin);
        }
        if (!usuarioRepository.existsByCorreo("vendedor@novastore.cl")) {
            Usuario vendedor = new Usuario(
                    "Vendedor",
                    "vendedor@novastore.cl",
                    "22222222-2",
                    passwordEncoder.encode("vendedor123")
            );
            vendedor.getRoles().add(rolVendedor);
            usuarioRepository.save(vendedor);
        }
        
    }

    private Rol crearRolSiNoExiste(String nombre) {
        return rolRepository.findByNombre(nombre)
                .orElseGet(() -> rolRepository.save(new Rol(nombre)));
    }
}
