package es.killobyte.bellavista.backend.auth;

import es.killobyte.bellavista.backend.account.UserResponse;

import java.time.Instant;

public record TokenResponse(String token, Instant expiresAt, UserResponse user, boolean newUser) {
}
