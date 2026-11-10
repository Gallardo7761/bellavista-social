package es.killobyte.bellavista.backend.place;

import lombok.RequiredArgsConstructor;
import es.killobyte.bellavista.backend.common.NotFoundException;
import es.killobyte.bellavista.backend.common.Search;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class PlaceService {
    private final PlaceRepository places;

    public List<PlaceResponse> findAll() {
        return places.findAllByOrderByName().stream().map(PlaceResponse::from).toList();
    }

    public List<PlaceResponse> findByType(PlaceType type) {
        return places.findByTypeOrderByName(type).stream().map(PlaceResponse::from).toList();
    }

    public List<PlaceResponse> search(String query) {
        return places.search(Search.pattern(query)).stream().map(PlaceResponse::from).toList();
    }

    public PlaceResponse findById(UUID placeId) {
        return PlaceResponse.from(get(placeId));
    }

    public PlaceResponse findBySlug(String slug) {
        return places.findBySlug(slug)
                .map(PlaceResponse::from)
                .orElseThrow(() -> new NotFoundException("Lugar no encontrado"));
    }

    @Transactional
    public PlaceResponse create(PlaceRequest request) {
        Place place = new Place();
        apply(place, request);
        return PlaceResponse.from(places.saveAndFlush(place));
    }

    @Transactional
    public PlaceResponse update(UUID placeId, PlaceRequest request) {
        Place place = get(placeId);
        apply(place, request);
        return PlaceResponse.from(places.saveAndFlush(place));
    }

    @Transactional
    public void delete(UUID placeId) {
        places.delete(get(placeId));
    }

    private Place get(UUID placeId) {
        return places.findById(placeId).orElseThrow(() -> new NotFoundException("Lugar no encontrado"));
    }

    private void apply(Place place, PlaceRequest request) {
        place.setSlug(request.slug());
        place.setType(request.type());
        place.setName(request.name());
        place.setAddress(request.address());
        place.setDescription(request.description());
        place.setLat(request.lat());
        place.setLon(request.lon());
    }
}
