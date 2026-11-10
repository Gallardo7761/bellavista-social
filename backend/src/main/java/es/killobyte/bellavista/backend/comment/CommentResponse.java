package es.killobyte.bellavista.backend.comment;

import es.killobyte.bellavista.backend.account.AccountResponse;

import java.time.Instant;
import java.util.UUID;

public record CommentResponse(
        UUID id,
        UUID postId,
        UUID parentId,
        AccountResponse author,
        String body,
        long likes,
        boolean liked,
        boolean edited,
        boolean deleted,
        Instant createdAt
) {
    public static CommentResponse from(Comment comment, long likes, boolean liked) {
        boolean deleted = comment.getDeletedAt() != null;
        return new CommentResponse(
                comment.getId(),
                comment.getPost().getId(),
                comment.getParent() == null ? null : comment.getParent().getId(),
                deleted ? null : AccountResponse.from(comment.getAuthor()),
                deleted ? null : comment.getBody(),
                deleted ? 0 : likes,
                !deleted && liked,
                comment.getEditedAt() != null,
                deleted,
                comment.getCreatedAt()
        );
    }
}
