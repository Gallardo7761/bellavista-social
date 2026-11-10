package es.killobyte.bellavista.backend.search;

import lombok.RequiredArgsConstructor;
import es.killobyte.bellavista.backend.account.AccountService;
import es.killobyte.bellavista.backend.auth.CurrentUser;
import es.killobyte.bellavista.backend.event.EventService;
import es.killobyte.bellavista.backend.place.PlaceService;
import es.killobyte.bellavista.backend.post.PostService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/search")
@RequiredArgsConstructor
public class SearchController {
    private final PostService posts;
    private final EventService events;
    private final AccountService accounts;
    private final PlaceService places;

    @GetMapping
    public SearchResponse search(@RequestParam String q, @AuthenticationPrincipal Jwt jwt) {
        if (q.trim().length() < 2) return SearchResponse.EMPTY;
        UUID viewer = CurrentUser.viewer(jwt);
        return new SearchResponse(posts.search(q, viewer), events.search(q, viewer), accounts.searchByName(q), places.search(q));
    }
}
