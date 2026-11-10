package es.killobyte.bellavista.backend.moderation;

import jakarta.validation.constraints.NotNull;
import es.killobyte.bellavista.backend.report.ReportStatus;

public record ResolveReportsRequest(@NotNull ReportStatus status) {
}
