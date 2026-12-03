package com.moviles.catalogo.dtos;

import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.Pattern;
import com.moviles.catalogo.entities.Comunidad;

public record NegocioUpdateDTO(
    @Size(max = 100) String nombreNegocio,
    String direccionNegocio,
    Comunidad comunidad,
    @Size(max = 25)
    @Pattern(regexp = "(?i)^$|^\\+?[0-9\\s().-]{6,25}$", message = "Ingresa un teléfono válido")
    String telefonoNegocio,
    @Size(max = 25)
    @Pattern(regexp = "(?i)^$|^\\+?[0-9\\s().-]{6,25}$", message = "Ingresa un WhatsApp válido")
    String telefonoWhatsapp,
    @Size(max = 2048)
    @Pattern(
        regexp = "(?i)^$|^https://(www\\.google\\.com/maps/embed\\?[^\\s]+|maps\\.google\\.com/maps\\?[^\\s]*output=embed[^\\s]*)$",
        message = "Usa el enlace de inserción (embed) de Google Maps"
    )
    String mapaEmbedUrl,
    String fotoNegocio,
    @Size(min = 8, max = 72) String passwordNegocio
) {}
