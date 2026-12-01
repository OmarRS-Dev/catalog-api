package com.moviles.catalogo.dtos;

import com.moviles.catalogo.entities.EstadoVerificacion;

public record NegocioRevisionDTO(
    long idNegocio,
    String nombreNegocio,
    String direccionNegocio,
    String telefonoNegocio,
    String telefonoWhatsapp,
    String mapaEmbedUrl,
    String fotoNegocio,
    EstadoVerificacion estadoVerificacion,
    boolean verificado
) {}
