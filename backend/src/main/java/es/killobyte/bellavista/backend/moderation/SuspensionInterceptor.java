package es.killobyte.bellavista.backend.moderation;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import es.killobyte.bellavista.backend.account.AccountRepository;
import es.killobyte.bellavista.backend.auth.CurrentUser;
import es.killobyte.bellavista.backend.common.ForbiddenException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.Set;
import java.util.UUID;

@Component
@RequiredArgsConstructor
public class SuspensionInterceptor implements HandlerInterceptor {
    private static final Set<String> READ_METHODS = Set.of("GET", "HEAD", "OPTIONS");
    private static final DateTimeFormatter DATE = DateTimeFormatter.ofPattern("dd/MM/yyyy 'a las' HH:mm").withZone(ZoneId.of("Europe/Madrid"));

    private final AccountRepository accounts;

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        if (READ_METHODS.contains(request.getMethod())) return true;
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof Jwt jwt)) return true;
        check(CurrentUser.accountId(jwt), "Tu cuenta");
        String as = request.getParameter("as");
        if (as != null) {
            try {
                check(UUID.fromString(as), "Esta entidad");
            } catch (IllegalArgumentException ignored) {
                return true;
            }
        }
        return true;
    }

    private void check(UUID accountId, String who) {
        accounts.findById(accountId)
                .filter(account -> account.getSuspendedUntil() != null && account.getSuspendedUntil().isAfter(Instant.now()))
                .ifPresent(account -> {
                    Instant until = account.getSuspendedUntil();
                    String message = ModerationService.isPermanent(until)
                            ? who + " está bloqueada. Si crees que es un error, escribe a los moderadores"
                            : who + " está silenciada hasta el " + DATE.format(until);
                    String reason = account.getSuspensionReason();
                    throw new ForbiddenException(reason == null ? message : message + ". Motivo: " + reason);
                });
    }
}
