package es.killobyte.bellavista.backend.file;

import lombok.RequiredArgsConstructor;
import es.killobyte.bellavista.backend.auth.CurrentUser;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.time.Duration;
import java.util.UUID;

@RestController
@RequestMapping("/files")
@RequiredArgsConstructor
public class FileController {
    private final StoredFileService files;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<FileResponse> upload(@RequestParam("file") MultipartFile file, @AuthenticationPrincipal Jwt jwt) {
        FileResponse saved = files.upload(CurrentUser.userId(jwt), file);
        return ResponseEntity
                .created(ServletUriComponentsBuilder.fromCurrentRequest().path("/{id}").build(saved.id()))
                .body(saved);
    }

    @GetMapping("/{fileId}")
    public ResponseEntity<Resource> download(@PathVariable UUID fileId) {
        FileContent content = files.load(fileId);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(content.mimeType()))
                .cacheControl(CacheControl.maxAge(Duration.ofDays(365)).cachePublic().immutable())
                .body(content.resource());
    }

    @GetMapping("/{fileId}/info")
    public FileResponse info(@PathVariable UUID fileId) {
        return files.findById(fileId);
    }

    @DeleteMapping("/{fileId}")
    @PreAuthorize("hasRole('ADMIN') or @access.isUploader(authentication, #fileId)")
    public ResponseEntity<Void> delete(@PathVariable UUID fileId) {
        files.delete(fileId);
        return ResponseEntity.noContent().build();
    }
}
