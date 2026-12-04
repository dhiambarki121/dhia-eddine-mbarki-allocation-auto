package com.auto.allocation.controller;

import com.auto.allocation.dto.allocation.AllocationRequest;
import com.auto.allocation.dto.allocation.AllocationResponse;
import com.auto.allocation.model.enums.AllocationStatus;
import com.auto.allocation.service.AllocationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/allocations")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Allocations", description = "Demandes d'allocation utilisateur, historique, véhicules alloués et validation ADMIN")
public class AllocationController {

    private final AllocationService allocationService;

    @PostMapping
    @Operation(
            summary = "Soumettre une demande d'allocation",
            description = "Permet à un utilisateur connecté de demander l'allocation d'un véhicule pour une période donnée (statut initial PENDING)."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Demande d'allocation créée"),
            @ApiResponse(responseCode = "400", description = "Dates invalides"),
            @ApiResponse(responseCode = "404", description = "Véhicule introuvable"),
            @ApiResponse(responseCode = "409", description = "Véhicule indisponible ou chevauchement de dates")
    })
    public ResponseEntity<AllocationResponse> createAllocation(
            Authentication authentication,
            @Valid @RequestBody AllocationRequest request
    ) {
        AllocationResponse response = allocationService.createAllocation(authentication.getName(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/my-history")
    @Operation(
            summary = "Consulter mon historique d'allocations",
            description = "Retourne toutes les demandes d'allocation de l'utilisateur connecté (en attente, acceptées, refusées, retournées)."
    )
    @ApiResponse(responseCode = "200", description = "Historique récupéré avec succès")
    public ResponseEntity<List<AllocationResponse>> getMyHistory(Authentication authentication) {
        return ResponseEntity.ok(allocationService.getMyHistory(authentication.getName()));
    }

    @GetMapping("/my-active")
    @Operation(
            summary = "Consulter mes voitures actuellement allouées",
            description = "Retourne les allocations acceptées (APPROVED) de l'utilisateur connecté."
    )
    @ApiResponse(responseCode = "200", description = "Voitures allouées récupérées avec succès")
    public ResponseEntity<List<AllocationResponse>> getMyActiveAllocations(Authentication authentication) {
        return ResponseEntity.ok(allocationService.getMyActiveAllocations(authentication.getName()));
    }

    @GetMapping("/admin")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(
            summary = "Lister toutes les demandes d'allocation (ADMIN)",
            description = "Permet à l'administrateur de consulter toutes les demandes, avec filtre optionnel par statut."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Liste des demandes récupérée"),
            @ApiResponse(responseCode = "403", description = "Accès refusé (rôle ADMIN requis)")
    })
    public ResponseEntity<List<AllocationResponse>> getAllAllocations(
            @Parameter(description = "Statut optionnel (PENDING, APPROVED, REJECTED, RETURNED)")
            @RequestParam(required = false) AllocationStatus status
    ) {
        return ResponseEntity.ok(allocationService.getAllAllocations(status));
    }

    @PatchMapping("/admin/{id}/approve")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(
            summary = "Accepter une demande d'allocation (ADMIN)",
            description = "Passe la demande en APPROVED, marque le véhicule comme indisponible et envoie une notification email à l'utilisateur."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Demande acceptée"),
            @ApiResponse(responseCode = "404", description = "Demande introuvable"),
            @ApiResponse(responseCode = "409", description = "Statut incompatible avec l'acceptation")
    })
    public ResponseEntity<AllocationResponse> approveAllocation(
            @PathVariable Long id,
            @Parameter(description = "Note optionnelle de l'administrateur")
            @RequestParam(required = false) String adminNote
    ) {
        return ResponseEntity.ok(allocationService.approveAllocation(id, adminNote));
    }

    @PatchMapping("/admin/{id}/reject")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(
            summary = "Refuser une demande d'allocation (ADMIN)",
            description = "Passe la demande en REJECTED et envoie une notification email à l'utilisateur."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Demande refusée"),
            @ApiResponse(responseCode = "404", description = "Demande introuvable"),
            @ApiResponse(responseCode = "409", description = "Statut incompatible avec le refus")
    })
    public ResponseEntity<AllocationResponse> rejectAllocation(
            @PathVariable Long id,
            @Parameter(description = "Motif ou note optionnelle du refus")
            @RequestParam(required = false) String adminNote
    ) {
        return ResponseEntity.ok(allocationService.rejectAllocation(id, adminNote));
    }

    @PatchMapping("/admin/{id}/return")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(
            summary = "Marquer une allocation comme retournée (ADMIN)",
            description = "Passe une allocation APPROVED en RETURNED et rend le véhicule de nouveau disponible."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Véhicule marqué comme retourné"),
            @ApiResponse(responseCode = "404", description = "Demande introuvable"),
            @ApiResponse(responseCode = "409", description = "Seule une allocation APPROVED peut être retournée")
    })
    public ResponseEntity<AllocationResponse> markAsReturned(@PathVariable Long id) {
        return ResponseEntity.ok(allocationService.markAsReturned(id));
    }

    @DeleteMapping("/{id}")
    @Operation(
            summary = "Supprimer ou annuler une allocation",
            description = "Permet au propriétaire d'annuler sa demande si elle est en statut PENDING, ou à un ADMIN de supprimer une allocation."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "Allocation supprimée"),
            @ApiResponse(responseCode = "403", description = "Accès refusé"),
            @ApiResponse(responseCode = "404", description = "Demande introuvable"),
            @ApiResponse(responseCode = "409", description = "Impossible de supprimer une allocation non PENDING pour un utilisateur standard")
    })
    public ResponseEntity<Void> deleteAllocation(
            Authentication authentication,
            @PathVariable Long id
    ) {
        boolean isAdmin = authentication.getAuthorities().stream()
                .anyMatch(auth -> "ROLE_ADMIN".equals(auth.getAuthority()));
        allocationService.deleteAllocation(authentication.getName(), id, isAdmin);
        return ResponseEntity.noContent().build();
    }
}