package es.killobyte.bellavista.backend.file;

import es.killobyte.bellavista.backend.account.UserRepository;
import es.killobyte.bellavista.backend.common.BadRequestException;
import es.killobyte.bellavista.backend.common.NotFoundException;
import org.springframework.core.io.FileSystemResource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Instant;
import java.util.Map;
import java.util.UUID;

@Service
@Transactional(readOnly = true)
public class StoredFileService {
    private static final Map<String, String> EXTENSIONS = Map.of(
            "image/jpeg", "jpg",
            "image/png", "png",
            "image/webp", "webp",
            "image/gif", "gif"
    );

    private final StoredFileRepository files;
    private final UserRepository users;
    private final Path root;

    public StoredFileService(StoredFileRepository files, UserRepository users, StorageProperties properties) {
        this.files = files;
        this.users = users;
        this.root = properties.path().toAbsolutePath().normalize();
    }

    public FileResponse findById(UUID fileId) {
        return FileResponse.from(get(fileId));
    }

    public FileContent load(UUID fileId) {
        StoredFile file = get(fileId);
        FileSystemResource resource = new FileSystemResource(root.resolve(file.getPath()));
        if (!resource.exists()) {
            throw new NotFoundException("Archivo no encontrado");
        }
        return new FileContent(resource, file.getMimeType());
    }

    @Transactional
    public FileResponse upload(UUID uploaderId, MultipartFile upload) {
        if (upload.isEmpty()) {
            throw new BadRequestException("El archivo está vacío");
        }
        String extension = EXTENSIONS.get(upload.getContentType());
        if (extension == null) {
            throw new ResponseStatusException(HttpStatus.UNSUPPORTED_MEDIA_TYPE, "Solo se admiten imágenes JPEG, PNG, WebP o GIF");
        }
        String path = UUID.randomUUID() + "." + extension;
        byte[] clean;
        try {
            clean = ImageSanitizer.sanitize(upload.getBytes(), upload.getContentType());
            Files.createDirectories(root);
            Files.write(root.resolve(path), clean);
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
        StoredFile file = new StoredFile();
        file.setUploadedBy(users.getReferenceById(uploaderId));
        file.setName(displayName(upload.getOriginalFilename(), path));
        file.setPath(path);
        file.setSizeBytes(clean.length);
        file.setMimeType(upload.getContentType());
        return FileResponse.from(files.saveAndFlush(file));
    }

    @Transactional
    public void delete(UUID fileId) {
        remove(get(fileId));
    }

    @Transactional
    public void deleteUnusedBefore(Instant before) {
        files.findUnusedBefore(before).forEach(this::remove);
    }

    @Transactional
    public void deleteAllUploadedBy(UUID userId) {
        files.findByUploadedById(userId).forEach(this::remove);
    }

    private void remove(StoredFile file) {
        files.delete(file);
        files.flush();
        try {
            Files.deleteIfExists(root.resolve(file.getPath()));
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    private StoredFile get(UUID fileId) {
        return files.findById(fileId).orElseThrow(() -> new NotFoundException("Archivo no encontrado"));
    }

    private static String displayName(String original, String fallback) {
        if (original == null || original.isBlank()) return fallback;
        String name = Path.of(original).getFileName().toString();
        return name.length() > 255 ? name.substring(name.length() - 255) : name;
    }
}
