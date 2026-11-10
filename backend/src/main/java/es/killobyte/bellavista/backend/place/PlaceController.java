package es.killobyte.bellavista.backend.place;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/places")
@RequiredArgsConstructor
public class PlaceController {
    private final PlaceService places;

    @GetMapping
    public List<PlaceResponse> list(@RequestParam(required = false) PlaceType type) {
        return type != null ? places.findByType(type) : places.findAll();
    }

    @GetMapping("/{placeId}")
    public PlaceResponse get(@PathVariable UUID placeId) {
        return places.findById(placeId);
    }

    @GetMapping("/slug/{slug}")
    public PlaceResponse getBySlug(@PathVariable String slug) {
        return places.findBySlug(slug);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PlaceResponse> create(@Valid @RequestBody PlaceRequest request) {
        PlaceResponse place = places.create(request);
        return ResponseEntity
                .created(ServletUriComponentsBuilder.fromCurrentRequestUri().path("/{id}").build(place.id()))
                .body(place);
    }

    @PutMapping("/{placeId}")
    @PreAuthorize("hasRole('ADMIN')")
    public PlaceResponse update(@PathVariable UUID placeId, @Valid @RequestBody PlaceRequest request) {
        return places.update(placeId, request);
    }

    @DeleteMapping("/{placeId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable UUID placeId) {
        places.delete(placeId);
        return ResponseEntity.noContent().build();
    }
}
