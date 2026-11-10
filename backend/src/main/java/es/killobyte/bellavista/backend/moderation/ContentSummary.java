package es.killobyte.bellavista.backend.moderation;

import java.time.Instant;
import java.util.UUID;

public record ContentSummary(
        String title,
        String text,
        UUID authorId,
        String authorName,
        boolean hidden,
        boolean deleted,
        Instant createdAt
) {
}
