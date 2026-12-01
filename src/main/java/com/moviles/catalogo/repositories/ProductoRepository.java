package com.moviles.catalogo.repositories;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import com.moviles.catalogo.entities.EstadoVerificacion;
import com.moviles.catalogo.entities.Producto;

public interface ProductoRepository extends JpaRepository<Producto, Long> {
    
    List<Producto> findAllByOrderByIdProductoDesc();
    List<Producto> findByNegocioIdNegocioOrderByIdProductoDesc(Long idNegocio);
    List<Producto> findAllByNegocioEstadoVerificacionOrderByIdProductoDesc(
        EstadoVerificacion estadoVerificacion
    );
    List<Producto> findByNegocioIdNegocioAndNegocioEstadoVerificacionOrderByIdProductoDesc(
        Long idNegocio,
        EstadoVerificacion estadoVerificacion
    );
    Optional<Producto> findByIdProductoAndNegocioEstadoVerificacion(
        Long idProducto,
        EstadoVerificacion estadoVerificacion
    );

    @Query("""
        SELECT p FROM Producto p
        JOIN p.negocio n
        WHERE n.estadoVerificacion = com.moviles.catalogo.entities.EstadoVerificacion.VERIFICADO
          AND (
            LOWER(p.nombreProducto) LIKE LOWER(CONCAT('%', :query, '%'))
            OR LOWER(p.descripcionProducto) LIKE LOWER(CONCAT('%', :query, '%'))
          )
        ORDER BY p.idProducto DESC
        """)
    List<Producto> buscarEnNegociosVerificados(@Param("query") String query);

}
