package es.killobyte.bellavista.backend.account;

import lombok.RequiredArgsConstructor;
import es.killobyte.bellavista.backend.common.BadRequestException;
import es.killobyte.bellavista.backend.common.ConflictException;
import es.killobyte.bellavista.backend.common.NotFoundException;
import es.killobyte.bellavista.backend.file.StoredFileRepository;
import es.killobyte.bellavista.backend.place.PlaceRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AccountService {
    private final AccountRepository accounts;
    private final StoredFileRepository files;
    private final PlaceRepository places;
    private final UserRepository users;
    private final AccountMemberRepository members;

    public AccountResponse findById(UUID accountId) {
        return AccountResponse.from(get(accountId));
    }

    public List<AccountResponse> directory() {
        return accounts.findByTypeNotOrderByName(AccountType.PERSON).stream().map(AccountResponse::from).toList();
    }

    public List<AccountResponse> searchByName(String name) {
        return accounts.findByTypeNotAndNameContainingIgnoreCaseOrderByName(AccountType.PERSON, name.trim()).stream().map(AccountResponse::from).toList();
    }

    @Transactional
    public AccountResponse createOwned(UUID ownerUserId, AccountRequest request) {
        if (request.type() == null || request.type() == AccountType.PERSON) {
            throw new BadRequestException("Indica el tipo de entidad");
        }
        if (accounts.existsByTypeNotAndNameIgnoreCase(AccountType.PERSON, request.name().trim())) {
            throw new ConflictException("Ya hay una entidad con ese nombre");
        }
        Account account = new Account();
        account.setType(request.type());
        apply(account, request);
        accounts.saveAndFlush(account);
        AccountMember owner = new AccountMember(account, users.getReferenceById(ownerUserId));
        owner.setRole(MemberRole.OWNER);
        members.save(owner);
        return AccountResponse.from(account);
    }

    @Transactional
    public AccountResponse update(UUID accountId, AccountRequest request) {
        Account account = get(accountId);
        if (account.getType() != AccountType.PERSON
                && accounts.existsByTypeNotAndNameIgnoreCaseAndIdNot(AccountType.PERSON, request.name().trim(), accountId)) {
            throw new ConflictException("Ya hay una entidad con ese nombre");
        }
        apply(account, request);
        return AccountResponse.from(accounts.saveAndFlush(account));
    }

    @Transactional
    public AccountResponse changeType(UUID accountId, AccountType type) {
        Account account = get(accountId);
        account.setType(type);
        return AccountResponse.from(accounts.saveAndFlush(account));
    }

    @Transactional
    public AccountResponse verify(UUID accountId) {
        Account account = get(accountId);
        account.setVerifiedAt(Instant.now());
        return AccountResponse.from(accounts.saveAndFlush(account));
    }

    @Transactional
    public AccountResponse unverify(UUID accountId) {
        Account account = get(accountId);
        account.setVerifiedAt(null);
        return AccountResponse.from(accounts.saveAndFlush(account));
    }

    @Transactional
    public void delete(UUID accountId) {
        accounts.delete(get(accountId));
    }

    private Account get(UUID accountId) {
        return accounts.findById(accountId).orElseThrow(() -> new NotFoundException("Cuenta no encontrada"));
    }

    private void apply(Account account, AccountRequest request) {
        account.setName(request.name().trim());
        account.setBiography(request.biography());
        account.setAvatar(request.avatarFileId() == null ? null : files.getReferenceById(request.avatarFileId()));
        account.setPlace(request.placeId() == null ? null : places.getReferenceById(request.placeId()));
    }
}
