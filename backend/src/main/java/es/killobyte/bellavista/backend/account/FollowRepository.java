package es.killobyte.bellavista.backend.account;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.UUID;

public interface FollowRepository extends JpaRepository<Follow, FollowId> {
    @Query("select f.followed from Follow f where f.follower.id = :followerId order by f.createdAt desc")
    List<Account> findFollowedBy(UUID followerId);

    @Query("select f.follower from Follow f where f.followed.id = :followedId order by f.createdAt desc")
    List<Account> findFollowersOf(UUID followedId);

    long countByFollowerId(UUID followerId);

    long countByFollowedId(UUID followedId);
}
