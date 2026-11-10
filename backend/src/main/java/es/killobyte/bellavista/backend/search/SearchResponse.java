package es.killobyte.bellavista.backend.search;

import es.killobyte.bellavista.backend.account.AccountResponse;
import es.killobyte.bellavista.backend.event.EventResponse;
import es.killobyte.bellavista.backend.place.PlaceResponse;
import es.killobyte.bellavista.backend.post.PostResponse;

import java.util.List;

public record SearchResponse(
        List<PostResponse> posts,
        List<EventResponse> events,
        List<AccountResponse> accounts,
        List<PlaceResponse> places
) {
    static final SearchResponse EMPTY = new SearchResponse(List.of(), List.of(), List.of(), List.of());
}
