package es.killobyte.bellavista.backend.account;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

import java.io.Serializable;
import java.util.UUID;

@Embeddable
public record AccountMemberId(@Column(name = "account_id") UUID accountId, @Column(name = "user_id") UUID userId) implements Serializable {
}
