package com.auto.allocation.dto.auth;

import com.auto.allocation.model.enums.Role;

public record AuthResponse(
        String token,
        Long userId,
        String fullName,
        String email,
        Role role
) {}
