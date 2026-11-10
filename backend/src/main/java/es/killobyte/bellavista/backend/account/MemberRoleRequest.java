package es.killobyte.bellavista.backend.account;

import jakarta.validation.constraints.NotNull;

public record MemberRoleRequest(@NotNull MemberRole role) {
}
