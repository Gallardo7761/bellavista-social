package es.killobyte.bellavista.backend.file;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface StoredFileRepository extends JpaRepository<StoredFile, UUID> {
    @Query("select f.uploadedBy.id from StoredFile f where f.id = :fileId")
    Optional<UUID> findUploaderIdById(UUID fileId);

    List<StoredFile> findByUploadedById(UUID userId);

    @Query("""
            select f from StoredFile f
            where f.createdAt < :before
              and not exists (select a from PostAttachment a where a.file = f)
              and not exists (select acc from Account acc where acc.avatar = f)
            """)
    List<StoredFile> findUnusedBefore(Instant before);
}
