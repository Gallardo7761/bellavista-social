package es.killobyte.bellavista.backend.event;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record EventRequest(
        @NotBlank @Size(max = 100) String title,
        @Size(max = 1000) String description,
        UUID placeId,
        @NotNull Instant startsAt,
        Instant endsAt,
        EventRepeat repeat,
        LocalDate repeatUntil
) {
    @AssertTrue(message = "La actividad tiene que terminar después de empezar")
    public boolean isValidRange() {
        return startsAt == null || endsAt == null || endsAt.isAfter(startsAt);
    }

    @AssertTrue(message = "La fecha final de la repetición tiene que ser posterior al primer día")
    public boolean isValidRepeat() {
        if (repeatUntil == null) return true;
        return repeat != null && startsAt != null && !repeatUntil.isBefore(LocalDate.ofInstant(startsAt, Recurrence.ZONE));
    }
}
