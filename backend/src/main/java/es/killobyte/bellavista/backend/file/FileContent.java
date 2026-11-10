package es.killobyte.bellavista.backend.file;

import org.springframework.core.io.Resource;

public record FileContent(Resource resource, String mimeType) {
}
