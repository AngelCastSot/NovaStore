package com.NovaStore.backend.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import com.NovaStore.backend.model.Producto;
import com.NovaStore.backend.model.Rol;
import com.NovaStore.backend.repository.ProductoRepository;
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
    private final ProductoRepository productoRepository;

    // [FASE 1] Comentar este constructor al pasar a la Fase 5
    // public DataInitializer(RolRepository rolRepository) {
        //this.rolRepository = rolRepository;
    //}

    // [FASE 5] Descomentar este constructor (y comentar el de arriba)
    
    public DataInitializer(
            RolRepository rolRepository,
            UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder,
            ProductoRepository productoRepository
    ) {
        this.rolRepository = rolRepository;
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.productoRepository = productoRepository;
    }
    

    @Override
    public void run(String... args) {
        // <--- MODIFICAR si tu proyecto usa otros roles (siempre con prefijo ROLE_)
        crearRolSiNoExiste("ROLE_CLIENTE");
        Rol rolVendedor = crearRolSiNoExiste("ROLE_VENDEDOR");
        Rol rolAdmin = crearRolSiNoExiste("ROLE_ADMIN");

        // Catálogo inicial (los mismos 10 productos que tenía la tienda en el frontend)
        crearProductosIniciales();
        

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

    // Catálogo inicial de la tienda: solo crea los productos que todavía no existen
    private void crearProductosIniciales() {
        crearProductoSiNoExiste("AUD-001", "Audífonos Inalámbricos Nova Pulse",
                "Audífonos over-ear con cancelación de ruido activa y 30 horas de batería.",
                49990f, "productos/audifonos.png", 18, 4, "audio");
        crearProductoSiNoExiste("AUD-002", "Parlante Portátil Orbe Mini",
                "Parlante bluetooth resistente al agua (IPX6), 12 horas de autonomía.",
                24990f, "productos/parlante.png", 32, 6, "audio");
        crearProductoSiNoExiste("COM-001", "Mouse Ergonómico Flux",
                "Mouse inalámbrico ergonómico con sensor óptico de 4000 DPI.",
                45990f, "productos/mouse.png", 40, 8, "computacion");
        crearProductoSiNoExiste("COM-002", "Teclado Mecánico Cascade",
                "Teclado mecánico switches rojos, retroiluminado RGB, layout español.",
                39990f, "productos/teclado.png", 12, 3, "computacion");
        crearProductoSiNoExiste("HOG-001", "Lámpara Inteligente Halo",
                "Lámpara LED con control por app, 16 millones de colores.",
                18990f, "productos/lampara.png", 25, 5, "hogar-inteligente");
        crearProductoSiNoExiste("HOG-002", "Enchufe Inteligente Nexo",
                "Enchufe wifi con medición de consumo y control por voz.",
                9990f, "productos/enchufe.png", 3, 5, "hogar-inteligente");
        crearProductoSiNoExiste("GAM-001", "Control Gamer Vortex Pro",
                "Control inalámbrico compatible con PC y consolas, gatillos programables.",
                32990f, "productos/mando.png", 20, 4, "gaming");
        crearProductoSiNoExiste("GAM-002", "Silla Gamer Apex",
                "Silla ergonómica reclinable con soporte lumbar ajustable.",
                129990f, "productos/silla.png", 6, 2, "gaming");
        crearProductoSiNoExiste("WEA-001", "Smartwatch Pulse Fit",
                "Reloj inteligente con monitor cardíaco, GPS y resistencia al agua.",
                45990f, "productos/smartwatch.png", 15, 3, "wearables");
        crearProductoSiNoExiste("WEA-002", "Pulsera Fitness Bandy",
                "Pulsera de actividad física con notificaciones y monitor de sueño.",
                0f, "productos/pulsera.png", 50, 10, "wearables");
    }

    private void crearProductoSiNoExiste(String codigo, String nombre, String descripcion, Float precio,
                                         String imagen, int stock, int stockCritico, String categoria) {
        if (productoRepository.findByCodigo(codigo).isPresent()) return;

        Producto producto = new Producto(nombre, descripcion, precio, imagen, nombre);
        producto.setCodigo(codigo);
        producto.setStock(stock);
        producto.setStockCritico(stockCritico);
        producto.setCategoria(categoria);
        productoRepository.save(producto);
    }

    private Rol crearRolSiNoExiste(String nombre) {
        return rolRepository.findByNombre(nombre)
                .orElseGet(() -> rolRepository.save(new Rol(nombre)));
    }
}
