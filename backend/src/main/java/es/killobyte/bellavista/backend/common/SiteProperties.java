package es.killobyte.bellavista.backend.common;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties("bellavista.site")
public record SiteProperties(String publicUrl, String mailFrom, String contactEmail) {
}
