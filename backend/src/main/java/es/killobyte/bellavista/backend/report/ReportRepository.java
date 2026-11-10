package es.killobyte.bellavista.backend.report;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ReportRepository extends JpaRepository<Report, UUID> {
    Optional<Report> findByReporterIdAndTargetTypeAndTargetId(UUID reporterId, ReportTarget targetType, UUID targetId);

    Page<Report> findByStatusOrderByCreatedAt(ReportStatus status, Pageable pageable);

    Page<Report> findAllByOrderByCreatedAtDesc(Pageable pageable);

    long countByTargetTypeAndTargetIdAndStatus(ReportTarget targetType, UUID targetId, ReportStatus status);

    List<Report> findByTargetTypeAndTargetIdAndStatusOrderByCreatedAt(ReportTarget targetType, UUID targetId, ReportStatus status);

    @Query("""
            select r.targetType as targetType, r.targetId as targetId, count(r) as reports, min(r.createdAt) as firstReportedAt
            from Report r
            where r.status = :status
            group by r.targetType, r.targetId
            order by count(r) desc, min(r.createdAt)
            """)
    List<OpenTarget> findTargetsWithStatus(ReportStatus status);
}
