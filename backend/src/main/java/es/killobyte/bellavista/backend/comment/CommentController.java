package es.killobyte.bellavista.backend.comment;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import es.killobyte.bellavista.backend.auth.CurrentUser;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/comments")
@RequiredArgsConstructor
public class CommentController {
    private final CommentService comments;

    @GetMapping("/{commentId}")
    public CommentResponse get(@PathVariable UUID commentId, @AuthenticationPrincipal Jwt jwt) {
        return comments.findById(commentId, CurrentUser.viewer(jwt));
    }

    @PutMapping("/{commentId}")
    @PreAuthorize("@access.isCommentAuthor(authentication, #commentId)")
    public CommentResponse update(@PathVariable UUID commentId, @Valid @RequestBody CommentRequest request, @AuthenticationPrincipal Jwt jwt) {
        return comments.update(commentId, CurrentUser.isAdmin(jwt), request);
    }

    @DeleteMapping("/{commentId}")
    @PreAuthorize("@access.isCommentAuthor(authentication, #commentId) or @access.canModerateComment(authentication, #commentId)")
    public ResponseEntity<Void> delete(@PathVariable UUID commentId) {
        comments.delete(commentId);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{commentId}/hidden")
    @PreAuthorize("@access.canModerateComment(authentication, #commentId)")
    public ResponseEntity<Void> hide(@PathVariable UUID commentId) {
        comments.hide(commentId);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{commentId}/hidden")
    @PreAuthorize("@access.canModerateComment(authentication, #commentId)")
    public ResponseEntity<Void> unhide(@PathVariable UUID commentId) {
        comments.unhide(commentId);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{commentId}/like")
    @PreAuthorize("@access.canActAs(authentication, #as)")
    public ResponseEntity<Void> like(@PathVariable UUID commentId, @RequestParam(required = false) UUID as, @AuthenticationPrincipal Jwt jwt) {
        comments.like(commentId, CurrentUser.actingAs(jwt, as));
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{commentId}/like")
    @PreAuthorize("@access.canActAs(authentication, #as)")
    public ResponseEntity<Void> unlike(@PathVariable UUID commentId, @RequestParam(required = false) UUID as, @AuthenticationPrincipal Jwt jwt) {
        comments.unlike(commentId, CurrentUser.actingAs(jwt, as));
        return ResponseEntity.noContent().build();
    }
}
