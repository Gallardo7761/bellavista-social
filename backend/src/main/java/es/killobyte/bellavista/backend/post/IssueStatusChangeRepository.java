package es.killobyte.bellavista.backend.post;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface IssueStatusChangeRepository extends JpaRepository<IssueStatusChange, UUID> {
    List<IssueStatusChange> findByPostIdOrderByChangedAt(UUID postId);
}
