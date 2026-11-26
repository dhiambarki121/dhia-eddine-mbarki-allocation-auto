package com.auto.allocation.dto.allocation;

import com.auto.allocation.model.enums.AllocationStatus;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

public record AllocationResponse(
        Long id,
        Long userId,
        String userFullName,
        String userEmail,
        Long carId,
        String carBrand,
        String carModel,
        String carImageUrl,
        LocalDate startDate,
        LocalDate endDate,
        BigDecimal totalPrice,
        AllocationStatus status,
        String adminNote,
        Instant createdAt
) {}
