package es.killobyte.bellavista.backend.event;

import java.time.Instant;
import java.util.List;

public record EventCancelled(String title, Instant startsAt, List<String> emails) {
}
