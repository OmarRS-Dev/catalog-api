package com.moviles.catalogo.dtos;

import com.moviles.catalogo.entities.EstadoVerificacion;
import jakarta.validation.constraints.NotNull;

public record NegocioRevisionDecisionDTO(
    @NotNull EstadoVerificacion estadoVerificacion
) {}
