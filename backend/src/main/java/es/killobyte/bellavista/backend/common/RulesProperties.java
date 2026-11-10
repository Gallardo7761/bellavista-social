package es.killobyte.bellavista.backend.common;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;

import java.time.Duration;

@ConfigurationProperties("bellavista.rules")
public record RulesProperties(
        @DefaultValue("15m") Duration editWindow,
        @DefaultValue("10") int postsPerHour,
        @DefaultValue("30") int commentsPerHour,
        @DefaultValue("3") int reportsToHide,
        @DefaultValue("30d") Duration keepDeleted,
        @DefaultValue("24h") Duration keepUnusedFiles,
        @DefaultValue("10") int emailLinksPerIp
) {
}
