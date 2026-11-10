package es.killobyte.bellavista.backend.post;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface PostAttachmentRepository extends JpaRepository<PostAttachment, PostAttachmentId> {
    @EntityGraph(attributePaths = "file")
    List<PostAttachment> findByPostIdOrderByPosition(UUID postId);

    void deleteByPostId(UUID postId);
}
