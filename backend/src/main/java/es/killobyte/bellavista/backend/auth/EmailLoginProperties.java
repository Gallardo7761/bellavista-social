package es.killobyte.bellavista.backend.auth;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;

import java.time.Duration;

@ConfigurationProperties("bellavista.email-login")
public record EmailLoginProperties(
        @DefaultValue("15m") Duration ttl,
        @DefaultValue("3") int maxPerWindow
) {
}
