package es.killobyte.bellavista.backend.moderation;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import es.killobyte.bellavista.backend.common.SiteProperties;
import es.killobyte.bellavista.backend.report.ReportReason;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionalEventListener;

import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@Component
@RequiredArgsConstructor
public class ModerationMailer {
    private static final DateTimeFormatter DATE = DateTimeFormatter
            .ofPattern("d 'de' MMMM 'de' yyyy 'a las' HH:mm", Locale.of("es", "ES"))
            .withZone(ZoneId.of("Europe/Madrid"));

    private static final Map<ReportReason, String> REASONS = Map.of(
            ReportReason.SPAM, "es publicidad o spam",
            ReportReason.OFFENSIVE, "insulta, acosa o es ofensivo",
            ReportReason.PERSONAL_DATA, "muestra datos personales de alguien sin su permiso",
            ReportReason.ILLEGAL, "puede ser ilegal",
            ReportReason.OTHER, "incumple las normas de la comunidad por otro motivo");

    private final JavaMailSender mail;
    private final SiteProperties site;

    @TransactionalEventListener
    public void onModerated(ModerationNotice notice) {
        String subject = switch (notice.action()) {
            case AUTO_HIDDEN, HIDDEN -> "Hemos ocultado " + notice.what();
            case DELETED -> "Hemos borrado " + notice.what();
            case SUSPENDED -> "Hemos silenciado tu cuenta";
        };
        for (String email : notice.emails()) {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(site.mailFrom());
            message.setReplyTo(site.contactEmail());
            message.setTo(email);
            message.setSubject(subject);
            message.setText("""
                    Hola:

                    %s

                    %s
                    Si crees que es un error, responde a este correo contando por qué y una persona lo revisará.

                    Normas de la comunidad: %s/#/normas
                    """.formatted(what(notice), why(notice), site.publicUrl()));
            try {
                mail.send(message);
            } catch (MailException e) {
                log.warn("No se ha podido avisar a un autor de una decisión de moderación", e);
            }
        }
    }

    private String what(ModerationNotice notice) {
        return switch (notice.action()) {
            case AUTO_HIDDEN -> "Hemos ocultado %s en Bellavista. Ha sido automático: varios vecinos lo han denunciado y queda oculto hasta que lo revise un moderador, que puede volver a mostrarlo."
                    .formatted(notice.what());
            case HIDDEN -> "Un moderador ha ocultado %s en Bellavista. Ya no lo ve nadie más que tú.".formatted(notice.what());
            case DELETED -> "Un moderador ha borrado %s en Bellavista.".formatted(notice.what());
            case SUSPENDED -> notice.until() == null || ModerationService.isPermanent(notice.until())
                    ? "Un moderador ha silenciado tu cuenta de Bellavista: puedes entrar y leer, pero no publicar, comentar ni crear actividades."
                    : "Un moderador ha silenciado tu cuenta de Bellavista hasta el %s: hasta entonces puedes entrar y leer, pero no publicar, comentar ni crear actividades."
                            .formatted(DATE.format(notice.until()));
        };
    }

    private String why(ModerationNotice notice) {
        StringBuilder text = new StringBuilder();
        List<ReportReason> reasons = notice.reasons().stream().distinct().toList();
        if (!reasons.isEmpty()) {
            text.append("Los vecinos que lo denunciaron dicen que ")
                    .append(reasons.stream().map(REASONS::get).collect(Collectors.joining(", ")))
                    .append(".\n");
        }
        if (notice.note() != null) {
            text.append("Motivo: ").append(notice.note()).append("\n");
        }
        return text.toString();
    }
}
