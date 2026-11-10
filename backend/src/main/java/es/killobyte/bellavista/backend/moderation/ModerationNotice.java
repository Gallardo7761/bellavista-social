package es.killobyte.bellavista.backend.moderation;

import es.killobyte.bellavista.backend.report.ReportReason;

import java.time.Instant;
import java.util.List;

/**
 * Lo que se le cuenta al autor cuando se modera algo suyo, como pide el Reglamento de Servicios Digitales:
 * qué se ha hecho, sobre qué, por qué y si ha sido automático.
 */
public record ModerationNotice(List<String> emails, Action action, String what, List<ReportReason> reasons,
                               String note, Instant until) {
    public enum Action {
        AUTO_HIDDEN, HIDDEN, DELETED, SUSPENDED
    }
}
