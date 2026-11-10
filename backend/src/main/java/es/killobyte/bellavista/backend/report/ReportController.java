package es.killobyte.bellavista.backend.report;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import es.killobyte.bellavista.backend.auth.CurrentUser;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/reports")
@RequiredArgsConstructor
public class ReportController {
    private final ReportService reports;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ReportResponse create(@Valid @RequestBody ReportRequest request, @AuthenticationPrincipal Jwt jwt) {
        return reports.create(CurrentUser.userId(jwt), request);
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public Page<ReportResponse> list(@RequestParam(required = false) ReportStatus status, @PageableDefault(size = 20) Pageable pageable) {
        return reports.list(status, pageable);
    }

    @PutMapping("/{reportId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ReportResponse resolve(@PathVariable UUID reportId, @Valid @RequestBody ReportResolutionRequest request, @AuthenticationPrincipal Jwt jwt) {
        return reports.resolve(reportId, request.status(), CurrentUser.userId(jwt));
    }
}
