package es.killobyte.bellavista.backend.event;

import es.killobyte.bellavista.backend.account.AccountResponse;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public record EventResponse(
        UUID id,
        AccountResponse host,
        UUID placeId,
        String title,
        String description,
        Instant startsAt,
        Instant endsAt,
        EventRepeat repeat,
        LocalDate repeatUntil,
        List<Instant> occurrences,
        long interests,
        boolean interested,
        boolean hidden,
        Instant createdAt
) {
    public static EventResponse from(Event event, List<Instant> occurrences, long interests, boolean interested) {
        return new EventResponse(
                event.getId(),
                AccountResponse.from(event.getHost()),
                event.getPlace() == null ? null : event.getPlace().getId(),
                event.getTitle(),
                event.getDescription(),
                event.getStartsAt(),
                event.getEndsAt(),
                event.getRepeat(),
                event.getRepeatUntil(),
                occurrences,
                interests,
                interested,
                event.getHiddenAt() != null,
                event.getCreatedAt()
        );
    }
}
