package es.killobyte.bellavista.backend.auth;

import org.springframework.http.HttpStatus;
import org.springframework.security.oauth2.core.DelegatingOAuth2TokenValidator;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import java.util.Collection;
import java.util.List;

@Component
public class GoogleTokenVerifier {
    private final JwtDecoder decoder;

    public GoogleTokenVerifier(GoogleProperties properties) {
        List<String> clientIds = properties.clientIds() == null ? List.of()
                : properties.clientIds().stream().filter(id -> !id.isBlank()).toList();
        if (clientIds.isEmpty()) {
            this.decoder = null;
            return;
        }
        NimbusJwtDecoder nimbus = NimbusJwtDecoder.withJwkSetUri(properties.jwkSetUri()).build();
        nimbus.setJwtValidator(new DelegatingOAuth2TokenValidator<>(
                new JwtTimestampValidator(),
                new JwtClaimValidator<Object>(JwtClaimNames.ISS, iss -> iss != null && properties.issuers().contains(iss.toString())),
                new JwtClaimValidator<Collection<String>>(JwtClaimNames.AUD, aud -> aud != null && aud.stream().anyMatch(clientIds::contains)),
                new JwtClaimValidator<Object>("email", email -> email != null),
                new JwtClaimValidator<Object>("email_verified", verified -> Boolean.TRUE.equals(verified) || "true".equals(verified))
        ));
        this.decoder = nimbus;
    }

    public GoogleIdentity verify(String idToken) {
        if (decoder == null) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "El inicio de sesión con Google no está configurado");
        }
        try {
            Jwt jwt = decoder.decode(idToken);
            return new GoogleIdentity(jwt.getSubject(), jwt.getClaimAsString("email"), jwt.getClaimAsString("name"));
        } catch (JwtException e) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "No se ha podido verificar el inicio de sesión con Google");
        }
    }
}
