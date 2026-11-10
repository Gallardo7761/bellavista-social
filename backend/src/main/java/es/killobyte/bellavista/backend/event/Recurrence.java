package es.killobyte.bellavista.backend.event;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;

final class Recurrence {
    static final ZoneId ZONE = ZoneId.of("Europe/Madrid");

    private Recurrence() {
    }

    static List<Instant> next(Event event, Instant from, int max) {
        EventRepeat repeat = event.getRepeat();
        if (repeat == null) {
            return event.getStartsAt().isAfter(from) ? List.of(event.getStartsAt()) : List.of();
        }
        ZonedDateTime base = event.getStartsAt().atZone(ZONE);
        ZonedDateTime start = from.atZone(ZONE);
        LocalDate until = event.getRepeatUntil();
        long k = Math.max(0, switch (repeat) {
            case WEEKLY -> ChronoUnit.WEEKS.between(base, start);
            case BIWEEKLY -> ChronoUnit.WEEKS.between(base, start) / 2;
            case MONTHLY -> ChronoUnit.MONTHS.between(base, start);
        } - 1);
        List<Instant> result = new ArrayList<>();
        while (result.size() < max) {
            ZonedDateTime occurrence = switch (repeat) {
                case WEEKLY -> base.plusWeeks(k);
                case BIWEEKLY -> base.plusWeeks(2 * k);
                case MONTHLY -> base.plusMonths(k);
            };
            if (until != null && occurrence.toLocalDate().isAfter(until)) break;
            if (occurrence.toInstant().isAfter(from)) result.add(occurrence.toInstant());
            k++;
        }
        return result;
    }
}
