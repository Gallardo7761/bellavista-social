package es.killobyte.bellavista.backend.comment;

import lombok.RequiredArgsConstructor;
import es.killobyte.bellavista.backend.account.AccountRepository;
import es.killobyte.bellavista.backend.common.BadRequestException;
import es.killobyte.bellavista.backend.common.ForbiddenException;
import es.killobyte.bellavista.backend.common.NotFoundException;
import es.killobyte.bellavista.backend.common.RulesProperties;
import es.killobyte.bellavista.backend.common.TooManyRequestsException;
import es.killobyte.bellavista.backend.post.Post;
import es.killobyte.bellavista.backend.post.PostRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CommentService {
    private final CommentRepository comments;
    private final CommentLikeRepository likes;
    private final PostRepository posts;
    private final AccountRepository accounts;
    private final RulesProperties rules;

    public List<CommentResponse> forPost(UUID postId, UUID viewerId) {
        visiblePost(postId);
        List<Comment> all = comments.findByPostIdAndHiddenAtIsNullOrderByCreatedAt(postId);
        Set<UUID> withReplies = all.stream()
                .filter(c -> c.getDeletedAt() == null && c.getParent() != null)
                .map(c -> c.getParent().getId())
                .collect(Collectors.toSet());
        return all.stream()
                .filter(c -> c.getDeletedAt() == null || withReplies.contains(c.getId()))
                .map(c -> toResponse(c, viewerId))
                .toList();
    }

    public CommentResponse findById(UUID commentId, UUID viewerId) {
        return toResponse(get(commentId), viewerId);
    }

    @Transactional
    public CommentResponse create(UUID postId, UUID authorId, CommentRequest request) {
        Post post = visiblePost(postId);
        if (comments.countByAuthorIdAndCreatedAtAfter(authorId, Instant.now().minus(Duration.ofHours(1))) >= rules.commentsPerHour()) {
            throw new TooManyRequestsException("Has comentado mucho en poco tiempo. Espera un rato antes de seguir");
        }
        Comment comment = new Comment();
        comment.setPost(post);
        comment.setAuthor(accounts.getReferenceById(authorId));
        if (request.parentId() != null) {
            Comment parent = comments.findById(request.parentId())
                    .filter(c -> c.getDeletedAt() == null && c.getHiddenAt() == null)
                    .orElseThrow(() -> new NotFoundException("El comentario al que respondes ya no existe"));
            if (!parent.getPost().getId().equals(postId)) {
                throw new BadRequestException("Ese comentario es de otra publicación");
            }
            if (parent.getParent() != null) {
                throw new BadRequestException("Solo se puede responder a un comentario, no a una respuesta");
            }
            comment.setParent(parent);
        }
        comment.setBody(request.body());
        return toResponse(comments.saveAndFlush(comment), authorId);
    }

    @Transactional
    public CommentResponse update(UUID commentId, boolean admin, CommentRequest request) {
        Comment comment = get(commentId);
        if (!admin && comment.getCreatedAt().plus(rules.editWindow()).isBefore(Instant.now())) {
            throw new ForbiddenException("Solo se puede editar durante los primeros %d minutos".formatted(rules.editWindow().toMinutes()));
        }
        comment.setBody(request.body());
        comment.setEditedAt(Instant.now());
        return toResponse(comments.saveAndFlush(comment), comment.getAuthor().getId());
    }

    @Transactional
    public void hide(UUID commentId) {
        get(commentId).setHiddenAt(Instant.now());
    }

    @Transactional
    public void unhide(UUID commentId) {
        get(commentId).setHiddenAt(null);
    }

    @Transactional
    public void delete(UUID commentId) {
        get(commentId).setDeletedAt(Instant.now());
    }

    @Transactional
    public void like(UUID commentId, UUID accountId) {
        Comment comment = get(commentId);
        if (comment.getHiddenAt() != null) throw notFound();
        if (!likes.existsById(new CommentLikeId(commentId, accountId))) {
            likes.save(new CommentLike(comment, accounts.getReferenceById(accountId)));
        }
    }

    @Transactional
    public void unlike(UUID commentId, UUID accountId) {
        likes.deleteById(new CommentLikeId(commentId, accountId));
    }

    private Post visiblePost(UUID postId) {
        return posts.findById(postId)
                .filter(p -> p.getDeletedAt() == null && p.getHiddenAt() == null)
                .orElseThrow(() -> new NotFoundException("Publicación no encontrada"));
    }

    private Comment get(UUID commentId) {
        return comments.findById(commentId).filter(c -> c.getDeletedAt() == null).orElseThrow(CommentService::notFound);
    }

    private static NotFoundException notFound() {
        return new NotFoundException("Comentario no encontrado");
    }

    private CommentResponse toResponse(Comment comment, UUID viewerId) {
        UUID commentId = comment.getId();
        return CommentResponse.from(
                comment,
                likes.countByCommentId(commentId),
                viewerId != null && likes.existsById(new CommentLikeId(commentId, viewerId))
        );
    }
}
