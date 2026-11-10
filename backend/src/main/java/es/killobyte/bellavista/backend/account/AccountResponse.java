package es.killobyte.bellavista.backend.account;

import java.time.Instant;
import java.util.UUID;

public record AccountResponse(
        UUID id,
        AccountType type,
        String name,
        UUID avatarFileId,
        String biography,
        UUID placeId,
        boolean verified,
        Instant createdAt
) {
    public static AccountResponse from(Account account) {
        return new AccountResponse(
                account.getId(),
                account.getType(),
                account.getName(),
                account.getAvatar() == null ? null : account.getAvatar().getId(),
                account.getBiography(),
                account.getPlace() == null ? null : account.getPlace().getId(),
                account.getVerifiedAt() != null,
                account.getCreatedAt()
        );
    }
}
