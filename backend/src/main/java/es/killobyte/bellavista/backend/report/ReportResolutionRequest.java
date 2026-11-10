package es.killobyte.bellavista.backend.report;

import jakarta.validation.constraints.NotNull;

public record ReportResolutionRequest(@NotNull ReportStatus status) {
}
