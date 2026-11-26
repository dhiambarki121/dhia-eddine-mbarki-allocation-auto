package com.auto.allocation.dto.car;

import com.auto.allocation.model.enums.CarCategory;
import com.auto.allocation.model.enums.Transmission;

import java.math.BigDecimal;

public record CarResponse(
        Long id,
        String brand,
        String model,
        CarCategory category,
        BigDecimal pricePerDay,
        Transmission transmission,
        Integer seats,
        String city,
        String imageUrl,
        boolean available
) {}
