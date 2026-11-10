package es.killobyte.bellavista.backend.post;

import java.time.Instant;

public record StatusChangeResponse(IssueStatus status, Instant changedAt) {
    public static StatusChangeResponse from(IssueStatusChange change) {
        return new StatusChangeResponse(change.getStatus(), change.getChangedAt());
    }
}
