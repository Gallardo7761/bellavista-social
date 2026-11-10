package es.killobyte.bellavista.backend.account;

import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public interface AccountRepository extends JpaRepository<Account, UUID> {
    List<Account> findByTypeNotOrderByName(AccountType type);

    List<Account> findByTypeNotAndNameContainingIgnoreCaseOrderByName(AccountType type, String name);

    boolean existsByTypeNotAndNameIgnoreCase(AccountType type, String name);

    boolean existsByTypeNotAndNameIgnoreCaseAndIdNot(AccountType type, String name, UUID id);

    List<Account> findBySuspendedUntilAfterOrderBySuspendedUntil(Instant now);
}
