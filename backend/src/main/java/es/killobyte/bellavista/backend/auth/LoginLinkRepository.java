package es.killobyte.bellavista.backend.auth;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.time.Instant;

public interface LoginLinkRepository extends JpaRepository<LoginLink, String> {
    long countByEmailAndCreatedAtAfter(String email, Instant since);

    @Modifying
    @Query("delete from LoginLink l where l.expiresAt < :before")
    int deleteExpiredBefore(Instant before);
}
