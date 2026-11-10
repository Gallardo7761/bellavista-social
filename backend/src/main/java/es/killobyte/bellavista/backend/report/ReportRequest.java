package es.killobyte.bellavista.backend.report;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.UUID;

public record ReportRequest(
        @NotNull ReportTarget targetType,
        @NotNull UUID targetId,
        @NotNull ReportReason reason,
        @Size(max = 500) String details
) {
}
