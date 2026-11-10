package es.killobyte.bellavista.backend.comment;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

import java.io.Serializable;
import java.util.UUID;

@Embeddable
public record CommentLikeId(@Column(name = "comment_id") UUID commentId, @Column(name = "account_id") UUID accountId) implements Serializable {
}
