package es.killobyte.bellavista.backend.account;

import lombok.RequiredArgsConstructor;
import es.killobyte.bellavista.backend.common.ConflictException;
import es.killobyte.bellavista.backend.common.NotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AccountMemberService {
    private final AccountMemberRepository members;
    private final AccountRepository accounts;
    private final UserRepository users;

    public List<AccountMemberResponse> membersOf(UUID accountId) {
        return members.findByAccountId(accountId).stream().map(AccountMemberResponse::from).toList();
    }

    public List<MembershipResponse> membershipsOf(UUID userId) {
        return members.findByUserId(userId).stream().map(MembershipResponse::from).toList();
    }

    public boolean isMember(UUID accountId, UUID userId) {
        return members.existsById(new AccountMemberId(accountId, userId));
    }

    @Transactional
    public AccountMemberResponse add(UUID accountId, AccountMemberRequest request) {
        User user = users.findByEmail(request.email().trim().toLowerCase(Locale.ROOT))
                .orElseThrow(() -> new NotFoundException("No hay ninguna cuenta con ese correo. Pídele que entre una vez en Bellavista"));
        if (members.existsById(new AccountMemberId(accountId, user.getId()))) {
            throw new ConflictException("Esa persona ya es miembro");
        }
        AccountMember member = new AccountMember(accounts.getReferenceById(accountId), user);
        if (request.role() != null) member.setRole(request.role());
        return AccountMemberResponse.from(members.saveAndFlush(member));
    }

    @Transactional
    public AccountMemberResponse changeRole(UUID accountId, UUID userId, MemberRole role) {
        AccountMember member = get(accountId, userId);
        if (role != MemberRole.OWNER) keepOneOwner(member);
        member.setRole(role);
        return AccountMemberResponse.from(member);
    }

    @Transactional
    public void remove(UUID accountId, UUID userId) {
        AccountMember member = get(accountId, userId);
        keepOneOwner(member);
        members.delete(member);
    }

    private void keepOneOwner(AccountMember member) {
        if (member.getRole() == MemberRole.OWNER && members.countByAccountIdAndRole(member.getId().accountId(), MemberRole.OWNER) <= 1) {
            throw new ConflictException("La entidad tiene que tener al menos un responsable");
        }
    }

    private AccountMember get(UUID accountId, UUID userId) {
        return members.findById(new AccountMemberId(accountId, userId))
                .orElseThrow(() -> new NotFoundException("Miembro no encontrado"));
    }
}
