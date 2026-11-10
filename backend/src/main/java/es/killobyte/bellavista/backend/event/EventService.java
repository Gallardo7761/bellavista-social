package es.killobyte.bellavista.backend.event;

import lombok.RequiredArgsConstructor;
import es.killobyte.bellavista.backend.account.AccountRepository;
import es.killobyte.bellavista.backend.common.BadRequestException;
import es.killobyte.bellavista.backend.common.NotFoundException;
import es.killobyte.bellavista.backend.common.Search;
import es.killobyte.bellavista.backend.place.PlaceRepository;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class EventService {
    private final EventRepository events;
    private final EventInterestRepository interests;
    private final AccountRepository accounts;
    private final PlaceRepository places;
    private final ApplicationEventPublisher publisher;

    public List<EventResponse> upcoming(UUID viewerId) {
        Instant now = Instant.now();
        return events.findActive(now, LocalDate.now(Recurrence.ZONE)).stream()
                .map(event -> toResponse(event, viewerId))
                .filter(event -> !event.occurrences().isEmpty())
                .sorted(Comparator.comparing(event -> event.occurrences().getFirst()))
                .toList();
    }

    public List<EventResponse> search(String query, UUID viewerId) {
        return events.search(Search.pattern(query), PageRequest.of(0, 20)).stream()
                .map(event -> toResponse(event, viewerId))
                .toList();
    }

    public List<EventResponse> byHost(UUID hostId, UUID viewerId) {
        return events.findVisibleByHost(hostId).stream()
                .map(event -> toResponse(event, viewerId))
                .toList();
    }

    public EventResponse findById(UUID eventId, UUID viewerId) {
        Event event = get(eventId);
        if (event.getHiddenAt() != null && !event.getHost().getId().equals(viewerId)) {
            throw notFound();
        }
        return toResponse(event, viewerId);
    }

    @Transactional
    public EventResponse create(UUID hostId, EventRequest request) {
        requireFuture(request.startsAt());
        Event event = new Event();
        event.setHost(accounts.getReferenceById(hostId));
        apply(event, request);
        return toResponse(events.saveAndFlush(event), hostId);
    }

    @Transactional
    public EventResponse update(UUID eventId, EventRequest request) {
        Event event = get(eventId);
        if (!request.startsAt().equals(event.getStartsAt())) {
            requireFuture(request.startsAt());
        }
        apply(event, request);
        return toResponse(events.saveAndFlush(event), event.getHost().getId());
    }

    @Transactional
    public void delete(UUID eventId) {
        Event event = get(eventId);
        event.setDeletedAt(Instant.now());
        List<Instant> next = Recurrence.next(event, Instant.now(), 1);
        if (!next.isEmpty()) {
            publisher.publishEvent(new EventCancelled(event.getTitle(), next.getFirst(), interests.findInterestedEmails(eventId)));
        }
    }

    @Transactional
    public void markInterested(UUID eventId, UUID accountId) {
        Event event = get(eventId);
        if (event.getHiddenAt() != null) throw notFound();
        if (!interests.existsById(new EventInterestId(eventId, accountId))) {
            interests.save(new EventInterest(event, accounts.getReferenceById(accountId)));
        }
    }

    @Transactional
    public void unmarkInterested(UUID eventId, UUID accountId) {
        interests.deleteById(new EventInterestId(eventId, accountId));
    }

    private static void requireFuture(Instant startsAt) {
        if (!startsAt.isAfter(Instant.now())) {
            throw new BadRequestException("La actividad tiene que empezar en el futuro");
        }
    }

    private Event get(UUID eventId) {
        return events.findById(eventId).filter(e -> e.getDeletedAt() == null).orElseThrow(EventService::notFound);
    }

    private static NotFoundException notFound() {
        return new NotFoundException("Actividad no encontrada");
    }

    private void apply(Event event, EventRequest request) {
        event.setTitle(request.title());
        event.setDescription(request.description());
        event.setPlace(request.placeId() == null ? null : places.getReferenceById(request.placeId()));
        event.setStartsAt(request.startsAt());
        event.setEndsAt(request.endsAt());
        event.setRepeat(request.repeat());
        event.setRepeatUntil(request.repeat() == null ? null : request.repeatUntil());
    }

    private EventResponse toResponse(Event event, UUID viewerId) {
        UUID eventId = event.getId();
        return EventResponse.from(
                event,
                Recurrence.next(event, Instant.now(), 12),
                interests.countByEventId(eventId),
                viewerId != null && interests.existsById(new EventInterestId(eventId, viewerId))
        );
    }
}
