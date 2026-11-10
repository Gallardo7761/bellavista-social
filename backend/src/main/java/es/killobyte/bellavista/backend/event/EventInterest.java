package es.killobyte.bellavista.backend.event;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import es.killobyte.bellavista.backend.account.Account;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;

@Entity
@Table(name = "event_interests", schema = "bellavista")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class EventInterest {

    @EmbeddedId
    private EventInterestId id;

    @MapsId("eventId")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "event_id")
    private Event event;

    @MapsId("accountId")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "account_id")
    private Account account;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    public EventInterest(Event event, Account account) {
        this.id = new EventInterestId(event.getId(), account.getId());
        this.event = event;
        this.account = account;
    }
}
