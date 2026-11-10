package es.killobyte.bellavista.backend.account;

import java.time.Instant;
import java.util.UUID;

public record AccountMemberResponse(UUID accountId, UUID userId, String name, MemberRole role, Instant createdAt) {
    public static AccountMemberResponse from(AccountMember member) {
        return new AccountMemberResponse(
                member.getId().accountId(),
                member.getId().userId(),
                member.getUser().getAccount().getName(),
                member.getRole(),
                member.getCreatedAt()
        );
    }
}
