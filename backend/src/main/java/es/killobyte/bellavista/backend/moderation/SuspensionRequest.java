package es.killobyte.bellavista.backend.moderation;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

public record SuspensionRequest(@Min(1) @Max(3650) Integer days, @Size(max = 500) String reason) {
}
