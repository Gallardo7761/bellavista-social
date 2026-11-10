package es.killobyte.bellavista.backend.moderation;

import lombok.RequiredArgsConstructor;
import es.killobyte.bellavista.backend.account.Account;
import es.killobyte.bellavista.backend.account.AccountRepository;
import es.killobyte.bellavista.backend.account.UserRepository;
import es.killobyte.bellavista.backend.comment.Comment;
import es.killobyte.bellavista.backend.comment.CommentRepository;
import es.killobyte.bellavista.backend.common.BadRequestException;
import es.killobyte.bellavista.backend.common.NotFoundException;
import es.killobyte.bellavista.backend.event.Event;
import es.killobyte.bellavista.backend.event.EventRepository;
import es.killobyte.bellavista.backend.post.Post;
import es.killobyte.bellavista.backend.post.PostRepository;
import es.killobyte.bellavista.backend.report.Report;
import es.killobyte.bellavista.backend.report.ReportReason;
import es.killobyte.bellavista.backend.report.ReportRepository;
import es.killobyte.bellavista.backend.report.ReportResponse;
import es.killobyte.bellavista.backend.report.ReportStatus;
import es.killobyte.bellavista.backend.report.ReportTarget;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import java.util.function.Consumer;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ModerationService {
    static final Instant FOREVER = Instant.parse("9999-12-31T00:00:00Z");

    private final ReportRepository reports;
    private final PostRepository posts;
    private final CommentRepository comments;
    private final EventRepository events;
    private final AccountRepository accounts;
    private final UserRepository users;
    private final ApplicationEventPublisher publisher;

    public static boolean isPermanent(Instant until) {
        return until != null && until.isAfter(Instant.parse("9000-01-01T00:00:00Z"));
    }

    public List<QueueItem> queue() {
        return reports.findTargetsWithStatus(ReportStatus.OPEN).stream()
                .map(target -> new QueueItem(
                        target.getTargetType(),
                        target.getTargetId(),
                        target.getReports(),
                        target.getFirstReportedAt(),
                        reports.findByTargetTypeAndTargetIdAndStatusOrderByCreatedAt(target.getTargetType(), target.getTargetId(), ReportStatus.OPEN)
                                .stream().map(ReportResponse::from).toList(),
                        summarize(target.getTargetType(), target.getTargetId())))
                .toList();
    }

    @Transactional
    public void setHidden(ReportTarget type, UUID id, boolean hidden) {
        Instant value = hidden ? Instant.now() : null;
        boolean wasHidden = switch (type) {
            case POST -> swap(post(id).getHiddenAt(), value, post(id)::setHiddenAt);
            case COMMENT -> swap(comment(id).getHiddenAt(), value, comment(id)::setHiddenAt);
            case EVENT -> swap(event(id).getHiddenAt(), value, event(id)::setHiddenAt);
            case ACCOUNT -> throw new BadRequestException("Las cuentas no se ocultan: se silencian");
        };
        if (hidden && !wasHidden) {
            notifyAuthor(type, id, ModerationNotice.Action.HIDDEN);
        }
    }

    @Transactional
    public void setDeleted(ReportTarget type, UUID id, boolean deleted) {
        Instant value = deleted ? Instant.now() : null;
        boolean wasDeleted = switch (type) {
            case POST -> swap(post(id).getDeletedAt(), value, post(id)::setDeletedAt);
            case COMMENT -> swap(comment(id).getDeletedAt(), value, comment(id)::setDeletedAt);
            case EVENT -> swap(event(id).getDeletedAt(), value, event(id)::setDeletedAt);
            case ACCOUNT -> throw new BadRequestException("Las cuentas no se borran desde aquí: se silencian");
        };
        if (deleted && !wasDeleted) {
            notifyAuthor(type, id, ModerationNotice.Action.DELETED);
        }
    }

    @Transactional
    public void autoHide(ReportTarget type, UUID id) {
        boolean hid = switch (type) {
            case POST -> posts.findById(id).filter(p -> p.getHiddenAt() == null).map(p -> { p.setHiddenAt(Instant.now()); return true; }).orElse(false);
            case COMMENT -> comments.findById(id).filter(c -> c.getHiddenAt() == null).map(c -> { c.setHiddenAt(Instant.now()); return true; }).orElse(false);
            case EVENT -> events.findById(id).filter(e -> e.getHiddenAt() == null).map(e -> { e.setHiddenAt(Instant.now()); return true; }).orElse(false);
            case ACCOUNT -> false;
        };
        if (hid) {
            notifyAuthor(type, id, ModerationNotice.Action.AUTO_HIDDEN);
        }
    }

    @Transactional
    public int resolveReports(ReportTarget type, UUID id, ReportStatus status, UUID moderatorId) {
        List<Report> open = reports.findByTargetTypeAndTargetIdAndStatusOrderByCreatedAt(type, id, ReportStatus.OPEN);
        boolean reopen = status == ReportStatus.OPEN;
        for (Report report : open) {
            report.setStatus(status);
            report.setResolvedBy(reopen ? null : users.getReferenceById(moderatorId));
            report.setResolvedAt(reopen ? null : Instant.now());
        }
        return open.size();
    }

    public List<SuspensionResponse> suspensions() {
        return accounts.findBySuspendedUntilAfterOrderBySuspendedUntil(Instant.now()).stream()
                .map(SuspensionResponse::from)
                .toList();
    }

    @Transactional
    public SuspensionResponse suspend(UUID accountId, Integer days, String reason) {
        Account account = account(accountId);
        account.setSuspendedUntil(days == null ? FOREVER : Instant.now().plus(Duration.ofDays(days)));
        account.setSuspensionReason(reason == null || reason.isBlank() ? null : reason.trim());
        publisher.publishEvent(new ModerationNotice(users.findEmailsForAccount(accountId), ModerationNotice.Action.SUSPENDED,
                null, List.of(), account.getSuspensionReason(), account.getSuspendedUntil()));
        return SuspensionResponse.from(account);
    }

    @Transactional
    public void lift(UUID accountId) {
        Account account = account(accountId);
        account.setSuspendedUntil(null);
        account.setSuspensionReason(null);
    }

    /** Pone el valor nuevo y dice si ya había uno. */
    private static boolean swap(Instant old, Instant value, Consumer<Instant> setter) {
        setter.accept(value);
        return old != null;
    }

    private void notifyAuthor(ReportTarget type, UUID id, ModerationNotice.Action action) {
        record Author(UUID accountId, String what) {
        }
        Author author = switch (type) {
            case POST -> {
                Post p = post(id);
                yield new Author(p.getAuthor().getId(), p.getTitle() == null ? "una publicación tuya" : "tu publicación «%s»".formatted(p.getTitle()));
            }
            case COMMENT -> {
                Comment c = comment(id);
                yield new Author(c.getAuthor().getId(), "tu comentario «%s»".formatted(excerpt(c.getBody())));
            }
            case EVENT -> {
                Event e = event(id);
                yield new Author(e.getHost().getId(), "tu actividad «%s»".formatted(e.getTitle()));
            }
            case ACCOUNT -> throw new IllegalArgumentException();
        };
        List<ReportReason> reasons = reports.findByTargetTypeAndTargetIdAndStatusOrderByCreatedAt(type, id, ReportStatus.OPEN)
                .stream().map(Report::getReason).toList();
        publisher.publishEvent(new ModerationNotice(users.findEmailsForAccount(author.accountId()), action, author.what(), reasons, null, null));
    }

    private static String excerpt(String body) {
        String flat = body.strip().replaceAll("\\s+", " ");
        return flat.length() <= 80 ? flat : flat.substring(0, 79) + "…";
    }

    private ContentSummary summarize(ReportTarget type, UUID id) {
        return switch (type) {
            case POST -> posts.findById(id).map(p -> new ContentSummary(p.getTitle(), p.getBody(), p.getAuthor().getId(), p.getAuthor().getName(),
                    p.getHiddenAt() != null, p.getDeletedAt() != null, p.getCreatedAt())).orElse(null);
            case COMMENT -> comments.findById(id).map(c -> new ContentSummary(null, c.getBody(), c.getAuthor().getId(), c.getAuthor().getName(),
                    c.getHiddenAt() != null, c.getDeletedAt() != null, c.getCreatedAt())).orElse(null);
            case EVENT -> events.findById(id).map(e -> new ContentSummary(e.getTitle(), e.getDescription(), e.getHost().getId(), e.getHost().getName(),
                    e.getHiddenAt() != null, e.getDeletedAt() != null, e.getCreatedAt())).orElse(null);
            case ACCOUNT -> accounts.findById(id).map(a -> new ContentSummary(a.getName(), a.getBiography(), a.getId(), a.getName(),
                    false, false, a.getCreatedAt())).orElse(null);
        };
    }

    private Post post(UUID id) {
        return posts.findById(id).orElseThrow(() -> new NotFoundException("La publicación ya no existe"));
    }

    private Comment comment(UUID id) {
        return comments.findById(id).orElseThrow(() -> new NotFoundException("El comentario ya no existe"));
    }

    private Event event(UUID id) {
        return events.findById(id).orElseThrow(() -> new NotFoundException("La actividad ya no existe"));
    }

    private Account account(UUID id) {
        return accounts.findById(id).orElseThrow(() -> new NotFoundException("La cuenta ya no existe"));
    }
}
