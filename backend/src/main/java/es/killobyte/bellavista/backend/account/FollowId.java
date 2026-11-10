package es.killobyte.bellavista.backend.account;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

import java.io.Serializable;
import java.util.UUID;

@Embeddable
public record FollowId(@Column(name = "follower_id") UUID followerId, @Column(name = "followed_id") UUID followedId) implements Serializable {
}
