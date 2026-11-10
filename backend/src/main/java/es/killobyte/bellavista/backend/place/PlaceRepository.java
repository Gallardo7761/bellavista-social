package es.killobyte.bellavista.backend.place;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface PlaceRepository extends JpaRepository<Place, UUID> {
    Optional<Place> findBySlug(String slug);

    List<Place> findAllByOrderByName();

    List<Place> findByTypeOrderByName(PlaceType type);

    @Query("""
            select p from Place p
            where lower(p.name) like :pattern or lower(p.address) like :pattern or lower(p.description) like :pattern
            order by p.name
            """)
    List<Place> search(String pattern);
}
