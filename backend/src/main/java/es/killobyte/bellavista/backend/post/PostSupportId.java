package es.killobyte.bellavista.backend.post;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

import java.io.Serializable;
import java.util.UUID;

@Embeddable
public record PostSupportId(@Column(name = "post_id") UUID postId, @Column(name = "account_id") UUID accountId) implements Serializable {
}
