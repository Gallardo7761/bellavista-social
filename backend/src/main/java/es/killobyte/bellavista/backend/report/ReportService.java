package es.killobyte.bellavista.backend.report;

import lombok.RequiredArgsConstructor;
import es.killobyte.bellavista.backend.account.AccountRepository;
import es.killobyte.bellavista.backend.account.UserRepository;
import es.killobyte.bellavista.backend.comment.CommentRepository;
import es.killobyte.bellavista.backend.common.NotFoundException;
import es.killobyte.bellavista.backend.common.RulesProperties;
import es.killobyte.bellavista.backend.event.EventRepository;
import es.killobyte.bellavista.backend.moderation.ModerationService;
import es.killobyte.bellavista.backend.post.PostRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ReportService {
    private final ReportRepository reports;
    private final UserRepository users;
    private final PostRepository posts;
    private final CommentRepository comments;
    private final EventRepository events;
    private final AccountRepository accounts;
    private final ModerationService moderation;
    private final RulesProperties rules;

    public Page<ReportResponse> list(ReportStatus status, Pageable pageable) {
        Page<Report> page = status == null
                ? reports.findAllByOrderByCreatedAtDesc(pageable)
                : reports.findByStatusOrderByCreatedAt(status, pageable);
        return page.map(ReportResponse::from);
    }

    @Transactional
    public ReportResponse create(UUID reporterId, ReportRequest request) {
        if (!targetExists(request.targetType(), request.targetId())) {
            throw new NotFoundException("Lo que intentas denunciar ya no existe");
        }
        return reports.findByReporterIdAndTargetTypeAndTargetId(reporterId, request.targetType(), request.targetId())
                .map(ReportResponse::from)
                .orElseGet(() -> {
                    Report report = new Report();
                    report.setReporter(users.getReferenceById(reporterId));
                    report.setTargetType(request.targetType());
                    report.setTargetId(request.targetId());
                    report.setReason(request.reason());
                    report.setDetails(request.details() == null || request.details().isBlank() ? null : request.details().trim());
                    ReportResponse saved = ReportResponse.from(reports.saveAndFlush(report));
                    if (reports.countByTargetTypeAndTargetIdAndStatus(request.targetType(), request.targetId(), ReportStatus.OPEN) >= rules.reportsToHide()) {
                        moderation.autoHide(request.targetType(), request.targetId());
                    }
                    return saved;
                });
    }

    @Transactional
    public ReportResponse resolve(UUID reportId, ReportStatus status, UUID moderatorId) {
        Report report = reports.findById(reportId).orElseThrow(() -> new NotFoundException("Denuncia no encontrada"));
        report.setStatus(status);
        boolean open = status == ReportStatus.OPEN;
        report.setResolvedBy(open ? null : users.getReferenceById(moderatorId));
        report.setResolvedAt(open ? null : Instant.now());
        return ReportResponse.from(reports.saveAndFlush(report));
    }

    private boolean targetExists(ReportTarget type, UUID id) {
        return switch (type) {
            case POST -> posts.existsById(id);
            case COMMENT -> comments.existsById(id);
            case EVENT -> events.existsById(id);
            case ACCOUNT -> accounts.existsById(id);
        };
    }
}
