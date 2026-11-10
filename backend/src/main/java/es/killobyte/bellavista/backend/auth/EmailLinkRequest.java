package es.killobyte.bellavista.backend.auth;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record EmailLinkRequest(@NotBlank @Email @Size(max = 255) String email) {
}
