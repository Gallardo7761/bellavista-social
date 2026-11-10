package es.killobyte.bellavista.backend.account;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class FollowService {
    private final FollowRepository follows;
    private final AccountRepository accounts;

    public List<AccountResponse> following(UUID followerId) {
        return follows.findFollowedBy(followerId).stream().map(AccountResponse::from).toList();
    }

    public List<AccountResponse> followers(UUID followedId) {
        return follows.findFollowersOf(followedId).stream().map(AccountResponse::from).toList();
    }

    public long countFollowing(UUID followerId) {
        return follows.countByFollowerId(followerId);
    }

    public long countFollowers(UUID followedId) {
        return follows.countByFollowedId(followedId);
    }

    public boolean isFollowing(UUID followerId, UUID followedId) {
        return follows.existsById(new FollowId(followerId, followedId));
    }

    @Transactional
    public void follow(UUID followerId, UUID followedId) {
        if (!isFollowing(followerId, followedId)) {
            follows.save(new Follow(accounts.getReferenceById(followerId), accounts.getReferenceById(followedId)));
        }
    }

    @Transactional
    public void unfollow(UUID followerId, UUID followedId) {
        follows.deleteById(new FollowId(followerId, followedId));
    }
}
