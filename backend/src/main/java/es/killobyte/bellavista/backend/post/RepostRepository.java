package es.killobyte.bellavista.backend.post;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface RepostRepository extends JpaRepository<Repost, RepostId> {
    long countByPostId(UUID postId);
}
