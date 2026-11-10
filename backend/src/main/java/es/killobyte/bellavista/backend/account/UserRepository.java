package es.killobyte.bellavista.backend.account;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface UserRepository extends JpaRepository<User, UUID> {
    Optional<User> findByGoogleSubject(String googleSubject);

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    Optional<User> findByAccountId(UUID accountId);

    @Query("""
            select distinct u.email from User u
            where u.account.id = :accountId
               or exists (select 1 from AccountMember m where m.user = u and m.account.id = :accountId)
            """)
    List<String> findEmailsForAccount(UUID accountId);
}
