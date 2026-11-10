package es.killobyte.bellavista.backend.post;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface PostRepository extends JpaRepository<Post, UUID> {
    @EntityGraph(attributePaths = "author")
    @Query("select p from Post p where p.deletedAt is null and p.hiddenAt is null order by p.createdAt desc")
    Page<Post> findVisible(Pageable pageable);

    @EntityGraph(attributePaths = "author")
    @Query("select p from Post p where p.author.id = :authorId and p.deletedAt is null and p.hiddenAt is null order by p.createdAt desc")
    Page<Post> findVisibleByAuthor(UUID authorId, Pageable pageable);

    @EntityGraph(attributePaths = "author")
    @Query("select p from Post p where p.type = :type and p.deletedAt is null and p.hiddenAt is null order by p.createdAt desc")
    Page<Post> findVisibleByType(PostType type, Pageable pageable);

    @EntityGraph(attributePaths = "author")
    @Query("select p from Post p where p.place.id = :placeId and p.deletedAt is null and p.hiddenAt is null order by p.createdAt desc")
    Page<Post> findVisibleByPlace(UUID placeId, Pageable pageable);

    @EntityGraph(attributePaths = "author")
    @Query("""
            select p from Post p
            where p.deletedAt is null and p.hiddenAt is null
              and (lower(p.body) like :pattern or lower(p.title) like :pattern)
            order by p.createdAt desc
            """)
    List<Post> search(String pattern, Pageable limit);

    @Query("select p.author.id from Post p where p.id = :postId")
    Optional<UUID> findAuthorIdById(UUID postId);

    long countByAuthorIdAndCreatedAtAfter(UUID authorId, Instant since);

    @Modifying
    @Query("delete from Post p where p.deletedAt < :before")
    int purgeDeletedBefore(Instant before);
}
