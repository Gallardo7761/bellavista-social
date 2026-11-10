package es.killobyte.bellavista.backend.account;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import es.killobyte.bellavista.backend.auth.CurrentUser;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/accounts")
@RequiredArgsConstructor
public class AccountController {
    private final AccountService accounts;
    private final AccountMemberService members;
    private final FollowService follows;

    @GetMapping
    public List<AccountResponse> list(@RequestParam(required = false) String q) {
        return q != null && !q.isBlank() ? accounts.searchByName(q.trim()) : accounts.directory();
    }

    @GetMapping("/{accountId}")
    public AccountResponse get(@PathVariable UUID accountId) {
        return accounts.findById(accountId);
    }

    @PostMapping
    public ResponseEntity<AccountResponse> create(@Valid @RequestBody AccountRequest request, @AuthenticationPrincipal Jwt jwt) {
        AccountResponse account = accounts.createOwned(CurrentUser.userId(jwt), request);
        return ResponseEntity
                .created(ServletUriComponentsBuilder.fromCurrentRequestUri().path("/{id}").build(account.id()))
                .body(account);
    }

    @PutMapping("/{accountId}")
    @PreAuthorize("@access.canActAs(authentication, #accountId)")
    public AccountResponse update(@PathVariable UUID accountId, @Valid @RequestBody AccountRequest request) {
        return accounts.update(accountId, request);
    }

    @PutMapping("/{accountId}/type")
    @PreAuthorize("hasRole('ADMIN')")
    public AccountResponse changeType(@PathVariable UUID accountId, @Valid @RequestBody AccountTypeRequest request) {
        return accounts.changeType(accountId, request.type());
    }

    @PutMapping("/{accountId}/verification")
    @PreAuthorize("hasRole('ADMIN')")
    public AccountResponse verify(@PathVariable UUID accountId) {
        return accounts.verify(accountId);
    }

    @DeleteMapping("/{accountId}/verification")
    @PreAuthorize("hasRole('ADMIN')")
    public AccountResponse unverify(@PathVariable UUID accountId) {
        return accounts.unverify(accountId);
    }

    @DeleteMapping("/{accountId}")
    @PreAuthorize("hasRole('ADMIN') or @access.isEntityOwner(authentication, #accountId)")
    public ResponseEntity<Void> delete(@PathVariable UUID accountId) {
        accounts.delete(accountId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{accountId}/followers")
    public List<AccountResponse> followers(@PathVariable UUID accountId) {
        return follows.followers(accountId);
    }

    @GetMapping("/{accountId}/following")
    public List<AccountResponse> following(@PathVariable UUID accountId) {
        return follows.following(accountId);
    }

    @PutMapping("/{accountId}/follow")
    @PreAuthorize("@access.canActAs(authentication, #as)")
    public ResponseEntity<Void> follow(@PathVariable UUID accountId, @RequestParam(required = false) UUID as, @AuthenticationPrincipal Jwt jwt) {
        follows.follow(CurrentUser.actingAs(jwt, as), accountId);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{accountId}/follow")
    @PreAuthorize("@access.canActAs(authentication, #as)")
    public ResponseEntity<Void> unfollow(@PathVariable UUID accountId, @RequestParam(required = false) UUID as, @AuthenticationPrincipal Jwt jwt) {
        follows.unfollow(CurrentUser.actingAs(jwt, as), accountId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{accountId}/members")
    @PreAuthorize("@access.canActAs(authentication, #accountId)")
    public List<AccountMemberResponse> members(@PathVariable UUID accountId) {
        return members.membersOf(accountId);
    }

    @PostMapping("/{accountId}/members")
    @PreAuthorize("@access.isOwner(authentication, #accountId)")
    public ResponseEntity<AccountMemberResponse> addMember(@PathVariable UUID accountId, @Valid @RequestBody AccountMemberRequest request) {
        AccountMemberResponse member = members.add(accountId, request);
        return ResponseEntity.status(201).body(member);
    }

    @PutMapping("/{accountId}/members/{userId}")
    @PreAuthorize("@access.isOwner(authentication, #accountId)")
    public AccountMemberResponse changeRole(@PathVariable UUID accountId, @PathVariable UUID userId, @Valid @RequestBody MemberRoleRequest request) {
        return members.changeRole(accountId, userId, request.role());
    }

    @DeleteMapping("/{accountId}/members/{userId}")
    @PreAuthorize("@access.isOwner(authentication, #accountId) or @access.isSelf(authentication, #userId)")
    public ResponseEntity<Void> removeMember(@PathVariable UUID accountId, @PathVariable UUID userId) {
        members.remove(accountId, userId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/mine")
    public List<MembershipResponse> mine(@AuthenticationPrincipal Jwt jwt) {
        return members.membershipsOf(CurrentUser.userId(jwt));
    }
}
