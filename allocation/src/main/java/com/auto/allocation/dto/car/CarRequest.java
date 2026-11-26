package com.auto.allocation.dto.car;

import com.auto.allocation.model.enums.CarCategory;
import com.auto.allocation.model.enums.Transmission;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;

public record CarRequest(
        @NotBlank(message = "La marque est obligatoire")
        String brand,

        @NotBlank(message = "Le modèle est obligatoire")
        String model,

        @NotNull(message = "La catégorie est obligatoire")
        CarCategory category,

        @NotNull(message = "Le prix par jour est obligatoire")
        @DecimalMin(value = "1.0", message = "Le prix par jour doit être supérieur à 0")
        BigDecimal pricePerDay,

        @NotNull(message = "La transmission est obligatoire")
        Transmission transmission,

        @NotNull(message = "Le nombre de places est obligatoire")
        @Min(value = 2)
        @Max(value = 9)
        Integer seats,

        @NotBlank(message = "La ville est obligatoire")
        String city,

        String imageUrl,

        Boolean available
) {}