package es.killobyte.bellavista.backend.event;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import es.killobyte.bellavista.backend.common.SiteProperties;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionalEventListener;

import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.Locale;

@Slf4j
@Component
@RequiredArgsConstructor
public class EventCancellationMailer {
    private static final DateTimeFormatter DATE = DateTimeFormatter
            .ofPattern("EEEE d 'de' MMMM 'a las' HH:mm", Locale.of("es", "ES"))
            .withZone(ZoneId.of("Europe/Madrid"));

    private final JavaMailSender mail;
    private final SiteProperties site;

    @TransactionalEventListener
    public void onCancelled(EventCancelled event) {
        for (String email : event.emails()) {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(site.mailFrom());
            message.setTo(email);
            message.setSubject("Se ha cancelado: " + event.title());
            message.setText("""
                    Hola:

                    La actividad «%s», que era el %s, se ha cancelado.

                    Te escribimos porque la marcaste con «Me interesa» en Bellavista: %s
                    """.formatted(event.title(), DATE.format(event.startsAt()), site.publicUrl()));
            try {
                mail.send(message);
            } catch (MailException e) {
                log.warn("No se ha podido avisar de la cancelación a un interesado", e);
            }
        }
    }
}
