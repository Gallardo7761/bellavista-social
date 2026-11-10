package es.killobyte.bellavista.backend.post;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface PostLikeRepository extends JpaRepository<PostLike, PostLikeId> {
    long countByPostId(UUID postId);
}
