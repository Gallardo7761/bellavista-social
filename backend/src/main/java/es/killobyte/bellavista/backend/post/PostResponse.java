package es.killobyte.bellavista.backend.post;

import es.killobyte.bellavista.backend.account.AccountResponse;
import es.killobyte.bellavista.backend.file.FileResponse;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record PostResponse(
        UUID id,
        AccountResponse author,
        PostType type,
        String title,
        String body,
        UUID placeId,
        IssueStatus status,
        List<StatusChangeResponse> statusHistory,
        Instant resolvedAt,
        List<FileResponse> attachments,
        PostStats stats,
        boolean edited,
        boolean hidden,
        Instant createdAt
) {
    public static PostResponse from(Post post, List<FileResponse> attachments, PostStats stats, List<StatusChangeResponse> history) {
        return new PostResponse(
                post.getId(),
                AccountResponse.from(post.getAuthor()),
                post.getType(),
                post.getTitle(),
                post.getBody(),
                post.getPlace() == null ? null : post.getPlace().getId(),
                post.getStatus(),
                history,
                post.getResolvedAt(),
                attachments,
                stats,
                post.getEditedAt() != null,
                post.getHiddenAt() != null,
                post.getCreatedAt()
        );
    }
}
