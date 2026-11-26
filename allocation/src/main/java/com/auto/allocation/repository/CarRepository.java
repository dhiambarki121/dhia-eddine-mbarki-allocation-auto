package com.auto.allocation.repository;

import com.auto.allocation.model.Car;
import com.auto.allocation.model.enums.CarCategory;
import com.auto.allocation.model.enums.Transmission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;

@Repository
public interface CarRepository extends JpaRepository<Car, Long> {

    // Catalogue : uniquement les voitures disponibles
    List<Car> findByAvailableTrueOrderByIdAsc();

    // Filtres combinés optionnels pour le catalogue (catégorie, prix max, ville, recherche texte)
    @Query("""
            SELECT c FROM Car c
            WHERE (:onlyAvailable = false OR c.available = true)
              AND (:category IS NULL OR c.category = :category)
              AND (:transmission IS NULL OR c.transmission = :transmission)
              AND (:maxPrice IS NULL OR c.pricePerDay <= :maxPrice)
              AND (:city IS NULL OR LOWER(c.city) LIKE LOWER(CONCAT('%', :city, '%')))
              AND (
                  :search IS NULL
                  OR LOWER(c.brand) LIKE LOWER(CONCAT('%', :search, '%'))
                  OR LOWER(c.model) LIKE LOWER(CONCAT('%', :search, '%'))
                  OR LOWER(c.city) LIKE LOWER(CONCAT('%', :search, '%'))
              )
            ORDER BY c.id ASC
            """)
    List<Car> searchCars(
            @Param("onlyAvailable") boolean onlyAvailable,
            @Param("category") CarCategory category,
            @Param("transmission") Transmission transmission,
            @Param("maxPrice") BigDecimal maxPrice,
            @Param("city") String city,
            @Param("search") String search
    );
}
