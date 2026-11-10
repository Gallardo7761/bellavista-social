package es.killobyte.bellavista.backend.account;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface AccountMemberRepository extends JpaRepository<AccountMember, AccountMemberId> {
    List<AccountMember> findByAccountId(UUID accountId);

    List<AccountMember> findByUserId(UUID userId);

    long countByAccountIdAndRole(UUID accountId, MemberRole role);
}
