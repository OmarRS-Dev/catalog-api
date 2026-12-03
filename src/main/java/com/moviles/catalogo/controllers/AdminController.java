package com.moviles.catalogo.controllers;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.moviles.catalogo.dtos.NegocioRevisionDecisionDTO;
import com.moviles.catalogo.dtos.NegocioRevisionDTO;
import com.moviles.catalogo.entities.Negocio;
import com.moviles.catalogo.services.NegocioService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/admin/negocios")
public class AdminController {

    private final NegocioService negocioService;

    public AdminController(NegocioService negocioService) {
        this.negocioService = negocioService;
    }

    @GetMapping
    public ResponseEntity<List<NegocioRevisionDTO>> listarNegociosPorRevisar() {
        return ResponseEntity.ok(
            negocioService.obtenerNegociosPorRevisar().stream()
                .map(this::aRevisionDTO)
                .toList()
        );
    }

    @PutMapping("/{id}/verificacion")
    public ResponseEntity<NegocioRevisionDTO> actualizarVerificacion(
        @PathVariable Long id,
        @Valid @RequestBody NegocioRevisionDecisionDTO decision
    ) {
        Negocio actualizado = negocioService.actualizarEstadoVerificacion(
            id,
            decision.estadoVerificacion()
        );
        return ResponseEntity.ok(aRevisionDTO(actualizado));
    }

    private NegocioRevisionDTO aRevisionDTO(Negocio negocio) {
        return new NegocioRevisionDTO(
            negocio.getIdNegocio(),
            negocio.getNombreNegocio(),
            negocio.getDireccionNegocio(),
            negocio.getComunidad(),
            negocio.getTelefonoNegocio(),
            negocio.getTelefonoWhatsapp(),
            negocio.getMapaEmbedUrl(),
            negocio.getFotoNegocio(),
            negocio.getEstadoVerificacion(),
            negocio.isVerificado()
        );
    }
}
