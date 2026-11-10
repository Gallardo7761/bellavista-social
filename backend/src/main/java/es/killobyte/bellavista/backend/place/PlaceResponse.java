package es.killobyte.bellavista.backend.place;

import java.util.UUID;

public record PlaceResponse(
        UUID id,
        String slug,
        PlaceType type,
        String name,
        String address,
        String description,
        double lat,
        double lon
) {
    public static PlaceResponse from(Place place) {
        return new PlaceResponse(
                place.getId(),
                place.getSlug(),
                place.getType(),
                place.getName(),
                place.getAddress(),
                place.getDescription(),
                place.getLat(),
                place.getLon()
        );
    }
}
