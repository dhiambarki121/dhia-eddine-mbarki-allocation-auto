package com.auto.allocation.repository;

import com.auto.allocation.model.Allocation;
import com.auto.allocation.model.enums.AllocationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface AllocationRepository extends JpaRepository<Allocation, Long> {

    // Historique complet des allocations d'un utilisateur (du plus récent au plus ancien)
    List<Allocation> findByUserIdOrderByCreatedAtDesc(Long userId);

    // Allocations d'un utilisateur filtrées par statut (ex: APPROVED pour ses voitures actuellement allouées)
    List<Allocation> findByUserIdAndStatusOrderByStartDateAsc(Long userId, AllocationStatus status);

    // Toutes les demandes d'allocation filtrées par statut (ex: PENDING pour le tableau de bord admin)
    List<Allocation> findByStatusOrderByCreatedAtDesc(AllocationStatus status);

    // Toutes les demandes triées par date de création décroissante
    List<Allocation> findAllByOrderByCreatedAtDesc();

    // Vérifie s'il existe déjà une allocation approuvée ou en attente qui chevauche les dates demandées pour une voiture
    @Query("""
            SELECT COUNT(a) > 0 FROM Allocation a
            WHERE a.car.id = :carId
              AND a.status IN :activeStatuses
              AND a.startDate <= :endDate
              AND a.endDate >= :startDate
            """)
    boolean existsOverlappingAllocation(
            @Param("carId") Long carId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate,
            @Param("activeStatuses") List<AllocationStatus> activeStatuses
    );
}
