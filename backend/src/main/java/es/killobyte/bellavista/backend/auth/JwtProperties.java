package es.killobyte.bellavista.backend.auth;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;

import java.time.Duration;

@ConfigurationProperties("bellavista.jwt")
public record JwtProperties(String secret, @DefaultValue("7d") Duration ttl) {
}
