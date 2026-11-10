package es.killobyte.bellavista.backend.report;

import java.time.Instant;
import java.util.UUID;

public interface OpenTarget {
    ReportTarget getTargetType();

    UUID getTargetId();

    long getReports();

    Instant getFirstReportedAt();
}
