package com.foody.rastreador.dto;

public record AuthResponse(
        String token,
        long expiresIn,
        UserResponse user
) {
}
