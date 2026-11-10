package es.killobyte.bellavista.backend.auth;

import lombok.RequiredArgsConstructor;
import es.killobyte.bellavista.backend.account.AccountMemberId;
import es.killobyte.bellavista.backend.account.AccountMemberRepository;
import es.killobyte.bellavista.backend.account.MemberRole;
import es.killobyte.bellavista.backend.comment.CommentRepository;
import es.killobyte.bellavista.backend.event.EventRepository;
import es.killobyte.bellavista.backend.file.StoredFileRepository;
import es.killobyte.bellavista.backend.post.PostRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Component;

import java.util.UUID;

@Component("access")
@RequiredArgsConstructor
public class AccessPolicy {
    private final AccountMemberRepository members;
    private final PostRepository posts;
    private final CommentRepository comments;
    private final EventRepository events;
    private final StoredFileRepository files;

    public boolean canActAs(Authentication auth, UUID accountId) {
        if (accountId == null) return true;
        Jwt jwt = jwt(auth);
        return accountId.equals(CurrentUser.accountId(jwt))
                || members.existsById(new AccountMemberId(accountId, CurrentUser.userId(jwt)));
    }

    public boolean isOwner(Authentication auth, UUID accountId) {
        Jwt jwt = jwt(auth);
        return accountId.equals(CurrentUser.accountId(jwt))
                || members.findById(new AccountMemberId(accountId, CurrentUser.userId(jwt)))
                        .map(member -> member.getRole() == MemberRole.OWNER)
                        .orElse(false);
    }

    public boolean isEntityOwner(Authentication auth, UUID accountId) {
        return !accountId.equals(CurrentUser.accountId(jwt(auth))) && isOwner(auth, accountId);
    }

    public boolean isSelf(Authentication auth, UUID userId) {
        return userId.equals(CurrentUser.userId(jwt(auth)));
    }

    public boolean isPostAuthor(Authentication auth, UUID postId) {
        return posts.findAuthorIdById(postId).map(authorId -> canActAs(auth, authorId)).orElse(true);
    }

    public boolean isCommentAuthor(Authentication auth, UUID commentId) {
        return comments.findAuthorIdById(commentId).map(authorId -> canActAs(auth, authorId)).orElse(true);
    }

    public boolean canModerateComment(Authentication auth, UUID commentId) {
        return isAdmin(auth) || comments.findPostAuthorIdById(commentId).map(authorId -> canActAs(auth, authorId)).orElse(true);
    }

    public boolean isEventHost(Authentication auth, UUID eventId) {
        return events.findHostIdById(eventId).map(hostId -> canActAs(auth, hostId)).orElse(true);
    }

    public boolean isUploader(Authentication auth, UUID fileId) {
        UUID userId = CurrentUser.userId(jwt(auth));
        return files.findUploaderIdById(fileId).map(userId::equals).orElse(true);
    }

    private static boolean isAdmin(Authentication auth) {
        return auth.getAuthorities().stream().anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));
    }

    private static Jwt jwt(Authentication auth) {
        return (Jwt) auth.getPrincipal();
    }
}
