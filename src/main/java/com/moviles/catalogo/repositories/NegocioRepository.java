package com.moviles.catalogo.repositories;

import org.springframework.data.jpa.repository.JpaRepository;
import com.moviles.catalogo.entities.Negocio;
import com.moviles.catalogo.entities.EstadoVerificacion;
import java.util.Optional;
import java.util.List;

public interface NegocioRepository extends JpaRepository<Negocio, Long> {
    Optional<Negocio> findByNombreNegocio(String NombreNegocio);
    List<Negocio> findByEstadoVerificacionNotOrderByIdNegocioDesc(EstadoVerificacion estadoVerificacion);
}
