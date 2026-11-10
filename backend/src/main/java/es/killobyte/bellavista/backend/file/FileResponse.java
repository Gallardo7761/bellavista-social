package es.killobyte.bellavista.backend.file;

import java.time.Instant;
import java.util.UUID;

public record FileResponse(UUID id, String name, String mimeType, int sizeBytes, Instant createdAt) {
    public static FileResponse from(StoredFile file) {
        return new FileResponse(file.getId(), file.getName(), file.getMimeType(), file.getSizeBytes(), file.getCreatedAt());
    }
}
