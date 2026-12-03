package com.NovaStore.backend.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name="productos")
public class Producto {

    //#region ATRIBUTOS
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false)
    private String nombre;
    private String descripcion;
    @Column(nullable = false)
    private Float precio;
    @Column(nullable = false)
    private String urlImagen;
    private String altImagen;
    // Campos que usa el frontend (pueden quedar vacíos en productos antiguos)
    private String codigo;
    private Integer stock;
    private Integer stockCritico;
    private String categoria;
    //#endregion

    //#region CONSTRUCTORES
    
    public Producto() {
    }


    public Producto(String nombre, String descripcion, Float precio, String urlImagen, String altImagen) {
        this.nombre = nombre;
        this.descripcion = descripcion;
        this.precio = precio;
        this.urlImagen = urlImagen;
        this.altImagen = altImagen;
    }

    //#endregion

    //#region GETTERS SETTERS

    public Long getId() {return id;}

    public void setId(Long id) {this.id = id;}

    public String getNombre() {return nombre;}

    public void setNombre(String nombre) {this.nombre = nombre;}

    public String getDescripcion() {return descripcion;}

    public void setDescripcion(String descripcion) {this.descripcion = descripcion;}

    public Float getPrecio() {return precio;}

    public void setPrecio(Float precio) {this.precio = precio;}

    public String getUrlImagen() {return urlImagen;}

    public void setUrlImagen(String urlImagen) {this.urlImagen = urlImagen;}

    public String getAltImagen() {return altImagen;}

    public void setAltImagen(String altImagen) {this.altImagen = altImagen;}

    public String getCodigo() {return codigo;}

    public void setCodigo(String codigo) {this.codigo = codigo;}

    public Integer getStock() {return stock;}

    public void setStock(Integer stock) {this.stock = stock;}

    public Integer getStockCritico() {return stockCritico;}

    public void setStockCritico(Integer stockCritico) {this.stockCritico = stockCritico;}

    public String getCategoria() {return categoria;}

    public void setCategoria(String categoria) {this.categoria = categoria;}

    //#endregion
    
}