package es.killobyte.bellavista.backend.event;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.UUID;

public interface EventInterestRepository extends JpaRepository<EventInterest, EventInterestId> {
    long countByEventId(UUID eventId);

    @Query("select u.email from User u, EventInterest i where i.account = u.account and i.event.id = :eventId")
    List<String> findInterestedEmails(UUID eventId);
}
