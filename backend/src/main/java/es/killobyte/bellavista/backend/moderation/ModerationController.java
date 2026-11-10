package es.killobyte.bellavista.backend.moderation;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import es.killobyte.bellavista.backend.auth.CurrentUser;
import es.killobyte.bellavista.backend.report.ReportTarget;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/moderation")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class ModerationController {
    private final ModerationService moderation;

    @GetMapping("/queue")
    public List<QueueItem> queue() {
        return moderation.queue();
    }

    @PutMapping("/content/{type}/{id}/hidden")
    public ResponseEntity<Void> hide(@PathVariable ReportTarget type, @PathVariable UUID id) {
        moderation.setHidden(type, id, true);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/content/{type}/{id}/hidden")
    public ResponseEntity<Void> unhide(@PathVariable ReportTarget type, @PathVariable UUID id) {
        moderation.setHidden(type, id, false);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/content/{type}/{id}/deleted")
    public ResponseEntity<Void> delete(@PathVariable ReportTarget type, @PathVariable UUID id) {
        moderation.setDeleted(type, id, true);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/content/{type}/{id}/deleted")
    public ResponseEntity<Void> restore(@PathVariable ReportTarget type, @PathVariable UUID id) {
        moderation.setDeleted(type, id, false);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/reports/{type}/{id}")
    public ResponseEntity<Void> resolveReports(@PathVariable ReportTarget type, @PathVariable UUID id,
                                               @Valid @RequestBody ResolveReportsRequest request, @AuthenticationPrincipal Jwt jwt) {
        moderation.resolveReports(type, id, request.status(), CurrentUser.userId(jwt));
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/suspensions")
    public List<SuspensionResponse> suspensions() {
        return moderation.suspensions();
    }

    @PutMapping("/accounts/{accountId}/suspension")
    public SuspensionResponse suspend(@PathVariable UUID accountId, @Valid @RequestBody SuspensionRequest request) {
        return moderation.suspend(accountId, request.days(), request.reason());
    }

    @DeleteMapping("/accounts/{accountId}/suspension")
    public ResponseEntity<Void> lift(@PathVariable UUID accountId) {
        moderation.lift(accountId);
        return ResponseEntity.noContent().build();
    }
}
