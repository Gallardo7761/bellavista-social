package es.killobyte.bellavista.backend.auth;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.util.List;

@ConfigurationProperties("bellavista.google")
public record GoogleProperties(List<String> clientIds, String jwkSetUri, List<String> issuers) {
}
