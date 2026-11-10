package es.killobyte.bellavista.backend.auth;

import jakarta.validation.constraints.NotBlank;

public record GoogleSignInRequest(@NotBlank String idToken) {
}
