package es.killobyte.bellavista.backend.post;

import jakarta.validation.constraints.NotNull;

public record PostStatusRequest(@NotNull IssueStatus status) {
}
