package com.moviles.catalogo.dtos;

import com.moviles.catalogo.entities.Comunidad;

public record NegocioResponseDTO(
    long idNegocio,
    String nombreNegocio,
    String direccionNegocio,
    Comunidad comunidad,
    String telefonoNegocio,
    String telefonoWhatsapp,
    String mapaEmbedUrl,
    String fotoNegocio,
    boolean verificado
) {}
