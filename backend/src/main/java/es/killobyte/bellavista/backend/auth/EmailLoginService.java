package es.killobyte.bellavista.backend.auth;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import es.killobyte.bellavista.backend.common.SiteProperties;
import es.killobyte.bellavista.backend.common.TooManyRequestsException;
import org.springframework.http.HttpStatus;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Locale;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class EmailLoginService {
    private static final SecureRandom RANDOM = new SecureRandom();

    private final LoginLinkRepository links;
    private final JavaMailSender mail;
    private final EmailLoginProperties properties;
    private final SiteProperties site;

    @Transactional
    public void sendLink(String email) {
        String normalized = email.trim().toLowerCase(Locale.ROOT);
        Instant now = Instant.now();
        if (links.countByEmailAndCreatedAtAfter(normalized, now.minus(properties.ttl())) >= properties.maxPerWindow()) {
            throw new TooManyRequestsException("Ya te hemos enviado varios enlaces. Mira tu correo o espera unos minutos");
        }
        byte[] raw = new byte[32];
        RANDOM.nextBytes(raw);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(raw);
        links.save(new LoginLink(hash(token), normalized, now.plus(properties.ttl())));

        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(site.mailFrom());
        message.setTo(normalized);
        message.setSubject("Tu enlace para entrar en Bellavista");
        message.setText("""
                Hola:

                Para entrar en Bellavista, abre este enlace:

                %s

                Caduca en %d minutos y solo sirve una vez. Si no lo has pedido tú, puedes ignorar este correo: sin el enlace nadie puede entrar en tu cuenta.
                """.formatted(site.publicUrl() + "/#/entrar?enlace=" + token, properties.ttl().toMinutes()));
        try {
            mail.send(message);
        } catch (MailException e) {
            log.error("No se ha podido enviar el enlace de acceso", e);
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "No hemos podido enviar el correo. Inténtalo dentro de un rato");
        }
    }

    @Transactional
    public String consume(String token) {
        Instant now = Instant.now();
        LoginLink link = links.findById(hash(token))
                .filter(l -> l.getUsedAt() == null && l.getExpiresAt().isAfter(now))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "El enlace no es válido o ha caducado. Pide uno nuevo"));
        link.setUsedAt(now);
        return link.getEmail();
    }

    @Transactional
    @Scheduled(cron = "0 30 4 * * *")
    public void purgeExpired() {
        links.deleteExpiredBefore(Instant.now());
    }

    private static String hash(String token) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}
