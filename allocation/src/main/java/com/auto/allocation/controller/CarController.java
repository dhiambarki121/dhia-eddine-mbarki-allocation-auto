package com.auto.allocation.controller;

import com.auto.allocation.dto.car.CarRequest;
import com.auto.allocation.dto.car.CarResponse;
import com.auto.allocation.model.enums.CarCategory;
import com.auto.allocation.model.enums.Transmission;
import com.auto.allocation.service.CarService;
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
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/cars")
@RequiredArgsConstructor
@Tag(name = "Véhicules", description = "Consultation du catalogue et gestion CRUD des véhicules (réservée à l'ADMIN)")
public class CarController {

    private final CarService carService;

    @GetMapping
    @Operation(
            summary = "Lister et filtrer les véhicules",
            description = "Retourne la liste des véhicules selon les filtres optionnels (disponibilité, catégorie, transmission, prix max, ville, recherche)."
    )
    @ApiResponse(responseCode = "200", description = "Liste des véhicules récupérée avec succès")
    public ResponseEntity<List<CarResponse>> getCars(
            @Parameter(description = "Filtrer uniquement les véhicules disponibles (par défaut true)")
            @RequestParam(defaultValue = "true") boolean onlyAvailable,

            @Parameter(description = "Catégorie du véhicule (CITADINE, BERLINE, SUV, SPORTIVE)")
            @RequestParam(required = false) CarCategory category,

            @Parameter(description = "Type de boîte de vitesse (MANUELLE, AUTOMATIQUE)")
            @RequestParam(required = false) Transmission transmission,

            @Parameter(description = "Prix maximum par jour")
            @RequestParam(required = false) BigDecimal maxPrice,

            @Parameter(description = "Ville du véhicule (ex: Tunis, Sousse)")
            @RequestParam(required = false) String city,

            @Parameter(description = "Recherche textuelle sur marque, modèle ou ville")
            @RequestParam(required = false) String search
    ) {
        return ResponseEntity.ok(carService.getCars(onlyAvailable, category, transmission, maxPrice, city, search));
    }

    @GetMapping("/{id}")
    @Operation(
            summary = "Récupérer un véhicule par son ID",
            description = "Retourne les détails complets d'un véhicule spécifique."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Véhicule trouvé"),
            @ApiResponse(responseCode = "404", description = "Véhicule introuvable")
    })
    public ResponseEntity<CarResponse> getCarById(
            @Parameter(description = "Identifiant du véhicule") @PathVariable Long id
    ) {
        return ResponseEntity.ok(carService.getCarById(id));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(
            summary = "Ajouter un véhicule (ADMIN)",
            description = "Crée un nouveau véhicule dans la flotte. Accessible uniquement aux administrateurs."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Véhicule créé avec succès"),
            @ApiResponse(responseCode = "400", description = "Données invalides"),
            @ApiResponse(responseCode = "403", description = "Accès refusé (rôle ADMIN requis)")
    })
    public ResponseEntity<CarResponse> createCar(@Valid @RequestBody CarRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(carService.createCar(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(
            summary = "Modifier un véhicule (ADMIN)",
            description = "Met à jour les informations d'un véhicule existant. Accessible uniquement aux administrateurs."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Véhicule mis à jour"),
            @ApiResponse(responseCode = "404", description = "Véhicule introuvable"),
            @ApiResponse(responseCode = "403", description = "Accès refusé (rôle ADMIN requis)")
    })
    public ResponseEntity<CarResponse> updateCar(
            @PathVariable Long id,
            @Valid @RequestBody CarRequest request
    ) {
        return ResponseEntity.ok(carService.updateCar(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(
            summary = "Supprimer un véhicule (ADMIN)",
            description = "Supprime un véhicule de la flotte. Accessible uniquement aux administrateurs."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "Véhicule supprimé"),
            @ApiResponse(responseCode = "404", description = "Véhicule introuvable"),
            @ApiResponse(responseCode = "403", description = "Accès refusé (rôle ADMIN requis)")
    })
    public ResponseEntity<Void> deleteCar(@PathVariable Long id) {
        carService.deleteCar(id);
        return ResponseEntity.noContent().build();
    }
}
