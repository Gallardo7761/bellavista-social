package es.killobyte.bellavista.backend.moderation;

import es.killobyte.bellavista.backend.account.Account;
import es.killobyte.bellavista.backend.account.AccountType;

import java.time.Instant;
import java.util.UUID;

public record SuspensionResponse(UUID accountId, String name, AccountType type, Instant until, boolean permanent, String reason) {
    public static SuspensionResponse from(Account account) {
        return new SuspensionResponse(
                account.getId(),
                account.getName(),
                account.getType(),
                account.getSuspendedUntil(),
                ModerationService.isPermanent(account.getSuspendedUntil()),
                account.getSuspensionReason()
        );
    }
}
