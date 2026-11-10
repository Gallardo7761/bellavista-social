package es.killobyte.bellavista.backend.post;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import es.killobyte.bellavista.backend.comment.CommentRequest;
import es.killobyte.bellavista.backend.comment.CommentResponse;
import es.killobyte.bellavista.backend.comment.CommentService;
import es.killobyte.bellavista.backend.auth.CurrentUser;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/posts")
@RequiredArgsConstructor
public class PostController {
    private final PostService posts;
    private final CommentService comments;

    @GetMapping
    public Page<PostResponse> list(@RequestParam(required = false) UUID author,
                                   @RequestParam(required = false) PostType type,
                                   @RequestParam(required = false) UUID place,
                                   @PageableDefault(size = 20) Pageable pageable,
                                   @AuthenticationPrincipal Jwt jwt) {
        UUID viewer = CurrentUser.viewer(jwt);
        if (author != null) return posts.byAuthor(author, pageable, viewer);
        if (type != null) return posts.byType(type, pageable, viewer);
        if (place != null) return posts.byPlace(place, pageable, viewer);
        return posts.feed(pageable, viewer);
    }

    @GetMapping("/{postId}")
    public PostResponse get(@PathVariable UUID postId, @AuthenticationPrincipal Jwt jwt) {
        return posts.findById(postId, CurrentUser.viewer(jwt));
    }

    @PostMapping
    @PreAuthorize("@access.canActAs(authentication, #as)")
    public ResponseEntity<PostResponse> create(@Valid @RequestBody PostRequest request,
                                               @RequestParam(required = false) UUID as,
                                               @AuthenticationPrincipal Jwt jwt) {
        PostResponse post = posts.create(CurrentUser.actingAs(jwt, as), CurrentUser.userId(jwt), request);
        return ResponseEntity
                .created(ServletUriComponentsBuilder.fromCurrentRequestUri().path("/{id}").build(post.id()))
                .body(post);
    }

    @PutMapping("/{postId}")
    @PreAuthorize("@access.isPostAuthor(authentication, #postId)")
    public PostResponse update(@PathVariable UUID postId, @Valid @RequestBody PostRequest request, @AuthenticationPrincipal Jwt jwt) {
        return posts.update(postId, CurrentUser.userId(jwt), CurrentUser.isAdmin(jwt), request);
    }

    @PutMapping("/{postId}/status")
    @PreAuthorize("hasRole('ADMIN') or @access.isPostAuthor(authentication, #postId)")
    public PostResponse changeStatus(@PathVariable UUID postId, @Valid @RequestBody PostStatusRequest request, @AuthenticationPrincipal Jwt jwt) {
        return posts.changeStatus(postId, request.status(), CurrentUser.userId(jwt), CurrentUser.isAdmin(jwt));
    }

    @PutMapping("/{postId}/resolved")
    @PreAuthorize("hasRole('ADMIN') or @access.isPostAuthor(authentication, #postId)")
    public PostResponse markResolved(@PathVariable UUID postId) {
        return posts.setResolved(postId, true);
    }

    @DeleteMapping("/{postId}/resolved")
    @PreAuthorize("hasRole('ADMIN') or @access.isPostAuthor(authentication, #postId)")
    public PostResponse markUnresolved(@PathVariable UUID postId) {
        return posts.setResolved(postId, false);
    }

    @DeleteMapping("/{postId}")
    @PreAuthorize("hasRole('ADMIN') or @access.isPostAuthor(authentication, #postId)")
    public ResponseEntity<Void> delete(@PathVariable UUID postId) {
        posts.delete(postId);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{postId}/like")
    @PreAuthorize("@access.canActAs(authentication, #as)")
    public ResponseEntity<Void> like(@PathVariable UUID postId, @RequestParam(required = false) UUID as, @AuthenticationPrincipal Jwt jwt) {
        posts.like(postId, CurrentUser.actingAs(jwt, as));
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{postId}/like")
    @PreAuthorize("@access.canActAs(authentication, #as)")
    public ResponseEntity<Void> unlike(@PathVariable UUID postId, @RequestParam(required = false) UUID as, @AuthenticationPrincipal Jwt jwt) {
        posts.unlike(postId, CurrentUser.actingAs(jwt, as));
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{postId}/support")
    @PreAuthorize("@access.canActAs(authentication, #as)")
    public ResponseEntity<Void> support(@PathVariable UUID postId, @RequestParam(required = false) UUID as, @AuthenticationPrincipal Jwt jwt) {
        posts.support(postId, CurrentUser.actingAs(jwt, as));
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{postId}/support")
    @PreAuthorize("@access.canActAs(authentication, #as)")
    public ResponseEntity<Void> unsupport(@PathVariable UUID postId, @RequestParam(required = false) UUID as, @AuthenticationPrincipal Jwt jwt) {
        posts.unsupport(postId, CurrentUser.actingAs(jwt, as));
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{postId}/repost")
    @PreAuthorize("@access.canActAs(authentication, #as)")
    public ResponseEntity<Void> repost(@PathVariable UUID postId, @RequestParam(required = false) UUID as, @AuthenticationPrincipal Jwt jwt) {
        posts.repost(postId, CurrentUser.actingAs(jwt, as));
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{postId}/repost")
    @PreAuthorize("@access.canActAs(authentication, #as)")
    public ResponseEntity<Void> unrepost(@PathVariable UUID postId, @RequestParam(required = false) UUID as, @AuthenticationPrincipal Jwt jwt) {
        posts.unrepost(postId, CurrentUser.actingAs(jwt, as));
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{postId}/comments")
    public List<CommentResponse> comments(@PathVariable UUID postId, @AuthenticationPrincipal Jwt jwt) {
        return comments.forPost(postId, CurrentUser.viewer(jwt));
    }

    @PostMapping("/{postId}/comments")
    @PreAuthorize("@access.canActAs(authentication, #as)")
    public ResponseEntity<CommentResponse> comment(@PathVariable UUID postId,
                                                   @Valid @RequestBody CommentRequest request,
                                                   @RequestParam(required = false) UUID as,
                                                   @AuthenticationPrincipal Jwt jwt) {
        CommentResponse comment = comments.create(postId, CurrentUser.actingAs(jwt, as), request);
        return ResponseEntity
                .created(ServletUriComponentsBuilder.fromCurrentContextPath().path("/comments/{id}").build(comment.id()))
                .body(comment);
    }
}
