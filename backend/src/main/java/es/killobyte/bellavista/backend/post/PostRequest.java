package es.killobyte.bellavista.backend.post;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.List;
import java.util.UUID;

public record PostRequest(
        PostType type,
        @Size(max = 120) String title,
        @NotBlank @Size(max = 2000) String body,
        UUID placeId,
        @Size(max = 4) List<UUID> attachmentIds
) {
}
