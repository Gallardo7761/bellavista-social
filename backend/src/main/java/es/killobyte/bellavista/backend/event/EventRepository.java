package es.killobyte.bellavista.backend.event;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface EventRepository extends JpaRepository<Event, UUID> {
    @EntityGraph(attributePaths = "host")
    @Query("""
            select e from Event e
            where e.deletedAt is null and e.hiddenAt is null
              and ((e.repeat is null and e.startsAt > :now)
                or (e.repeat is not null and (e.repeatUntil is null or e.repeatUntil >= :today)))
            """)
    List<Event> findActive(Instant now, LocalDate today);

    @EntityGraph(attributePaths = "host")
    @Query("""
            select e from Event e
            where e.deletedAt is null and e.hiddenAt is null
              and (lower(e.title) like :pattern or lower(e.description) like :pattern)
            order by e.startsAt desc
            """)
    List<Event> search(String pattern, Pageable limit);

    @EntityGraph(attributePaths = "host")
    @Query("select e from Event e where e.host.id = :hostId and e.deletedAt is null and e.hiddenAt is null order by e.startsAt")
    List<Event> findVisibleByHost(UUID hostId);

    @Query("select e.host.id from Event e where e.id = :eventId")
    Optional<UUID> findHostIdById(UUID eventId);

    @Modifying
    @Query("delete from Event e where e.deletedAt < :before")
    int purgeDeletedBefore(Instant before);
}
