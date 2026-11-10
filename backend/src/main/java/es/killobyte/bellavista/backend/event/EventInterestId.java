package es.killobyte.bellavista.backend.event;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

import java.io.Serializable;
import java.util.UUID;

@Embeddable
public record EventInterestId(@Column(name = "event_id") UUID eventId, @Column(name = "account_id") UUID accountId) implements Serializable {
}
