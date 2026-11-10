package es.killobyte.bellavista.backend.moderation;

import es.killobyte.bellavista.backend.report.ReportResponse;
import es.killobyte.bellavista.backend.report.ReportTarget;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record QueueItem(
        ReportTarget targetType,
        UUID targetId,
        long reports,
        Instant firstReportedAt,
        List<ReportResponse> items,
        ContentSummary content
) {
}
