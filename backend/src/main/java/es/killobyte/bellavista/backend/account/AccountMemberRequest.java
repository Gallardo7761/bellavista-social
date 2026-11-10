package es.killobyte.bellavista.backend.account;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record AccountMemberRequest(@NotBlank @Email String email, MemberRole role) {
}
