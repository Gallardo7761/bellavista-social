package es.killobyte.bellavista.backend.post;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface PostSupportRepository extends JpaRepository<PostSupport, PostSupportId> {
    long countByPostId(UUID postId);
}
