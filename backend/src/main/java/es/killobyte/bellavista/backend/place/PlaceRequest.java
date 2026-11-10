package es.killobyte.bellavista.backend.place;

import jakarta.validation.constraints.*;

public record PlaceRequest(
        @NotBlank @Size(max = 50) @Pattern(regexp = "^[a-z0-9_]+$") String slug,
        @NotNull PlaceType type,
        @NotBlank @Size(max = 255) String name,
        @Size(max = 255) String address,
        @Size(max = 500) String description,
        @NotNull @DecimalMin("-90") @DecimalMax("90") Double lat,
        @NotNull @DecimalMin("-180") @DecimalMax("180") Double lon
) {
}
