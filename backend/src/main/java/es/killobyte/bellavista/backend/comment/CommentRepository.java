package es.killobyte.bellavista.backend.comment;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface CommentRepository extends JpaRepository<Comment, UUID> {
    @EntityGraph(attributePaths = "author")
    List<Comment> findByPostIdAndHiddenAtIsNullOrderByCreatedAt(UUID postId);

    long countByPostIdAndHiddenAtIsNullAndDeletedAtIsNull(UUID postId);

    long countByAuthorIdAndCreatedAtAfter(UUID authorId, Instant since);

    @Query("select c.author.id from Comment c where c.id = :commentId")
    Optional<UUID> findAuthorIdById(UUID commentId);

    @Query("select c.post.author.id from Comment c where c.id = :commentId")
    Optional<UUID> findPostAuthorIdById(UUID commentId);

    @Modifying
    @Query("update Comment r set r.parent = null where r.parent.id in (select c.id from Comment c where c.deletedAt < :before)")
    int detachRepliesOfDeletedBefore(Instant before);

    @Modifying
    @Query("delete from Comment c where c.deletedAt < :before")
    int purgeDeletedBefore(Instant before);
}
