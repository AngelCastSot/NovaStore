package com.NovaStore.backend.security;

import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import com.NovaStore.backend.model.Usuario;
import com.NovaStore.backend.repository.UsuarioRepository;

import java.util.List;
@Service
public class CustomUserDetailsService implements UserDetailsService {
 private final UsuarioRepository usuarioRepository;
 public CustomUserDetailsService(UsuarioRepository usuarioRepository) {
 this.usuarioRepository = usuarioRepository;
 }
 @Override
 public UserDetails loadUserByUsername(String correo) throws UsernameNotFoundException {
 // <--- MODIFICAR si tu campo identificador se llama email o username
 Usuario usuario = usuarioRepository.findByCorreo(correo)
 .orElseThrow(() -> new UsernameNotFoundException("Usuario no encontrado: " + correo));
 List<SimpleGrantedAuthority> authorities = usuario.getRoles().stream()
 .map(rol -> new SimpleGrantedAuthority(rol.getNombre()))
 .toList();
 return new User(usuario.getCorreo(), usuario.getPassword(), authorities);
 }
}
