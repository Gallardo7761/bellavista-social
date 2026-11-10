package es.killobyte.bellavista.backend.event;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import es.killobyte.bellavista.backend.auth.CurrentUser;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/events")
@RequiredArgsConstructor
public class EventController {
    private final EventService events;

    @GetMapping
    public List<EventResponse> list(@RequestParam(required = false) UUID host, @AuthenticationPrincipal Jwt jwt) {
        UUID viewer = CurrentUser.viewer(jwt);
        return host != null ? events.byHost(host, viewer) : events.upcoming(viewer);
    }

    @GetMapping("/{eventId}")
    public EventResponse get(@PathVariable UUID eventId, @AuthenticationPrincipal Jwt jwt) {
        return events.findById(eventId, CurrentUser.viewer(jwt));
    }

    @PostMapping
    @PreAuthorize("@access.canActAs(authentication, #as)")
    public ResponseEntity<EventResponse> create(@Valid @RequestBody EventRequest request,
                                                @RequestParam(required = false) UUID as,
                                                @AuthenticationPrincipal Jwt jwt) {
        EventResponse event = events.create(CurrentUser.actingAs(jwt, as), request);
        return ResponseEntity
                .created(ServletUriComponentsBuilder.fromCurrentRequestUri().path("/{id}").build(event.id()))
                .body(event);
    }

    @PutMapping("/{eventId}")
    @PreAuthorize("@access.isEventHost(authentication, #eventId)")
    public EventResponse update(@PathVariable UUID eventId, @Valid @RequestBody EventRequest request) {
        return events.update(eventId, request);
    }

    @DeleteMapping("/{eventId}")
    @PreAuthorize("hasRole('ADMIN') or @access.isEventHost(authentication, #eventId)")
    public ResponseEntity<Void> delete(@PathVariable UUID eventId) {
        events.delete(eventId);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{eventId}/interest")
    @PreAuthorize("@access.canActAs(authentication, #as)")
    public ResponseEntity<Void> markInterested(@PathVariable UUID eventId, @RequestParam(required = false) UUID as, @AuthenticationPrincipal Jwt jwt) {
        events.markInterested(eventId, CurrentUser.actingAs(jwt, as));
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{eventId}/interest")
    @PreAuthorize("@access.canActAs(authentication, #as)")
    public ResponseEntity<Void> unmarkInterested(@PathVariable UUID eventId, @RequestParam(required = false) UUID as, @AuthenticationPrincipal Jwt jwt) {
        events.unmarkInterested(eventId, CurrentUser.actingAs(jwt, as));
        return ResponseEntity.noContent().build();
    }
}
