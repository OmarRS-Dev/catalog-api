package com.moviles.catalogo.dtos;

import com.moviles.catalogo.entities.EstadoVerificacion;
import com.moviles.catalogo.entities.Comunidad;

public record NegocioRevisionDTO(
    long idNegocio,
    String nombreNegocio,
    String direccionNegocio,
    Comunidad comunidad,
    String telefonoNegocio,
    String telefonoWhatsapp,
    String mapaEmbedUrl,
    String fotoNegocio,
    EstadoVerificacion estadoVerificacion,
    boolean verificado
) {}
