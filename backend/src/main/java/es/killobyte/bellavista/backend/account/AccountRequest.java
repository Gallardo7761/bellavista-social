package es.killobyte.bellavista.backend.account;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.UUID;

public record AccountRequest(
        AccountType type,
        @NotBlank @Size(max = 255) String name,
        UUID avatarFileId,
        @Size(max = 500) String biography,
        UUID placeId
) {
}
