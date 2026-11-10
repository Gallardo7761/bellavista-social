package es.killobyte.bellavista.backend.comment;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.UUID;

public record CommentRequest(@NotBlank @Size(max = 150) String body, UUID parentId) {
}
