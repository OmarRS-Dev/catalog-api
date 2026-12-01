package com.moviles.catalogo.dtos;

public record LoginResponseDTO(
    String token,
    String tokenType,
    long expiresInSeconds,
    String rol,
    NegocioResponseDTO negocio
) {}
