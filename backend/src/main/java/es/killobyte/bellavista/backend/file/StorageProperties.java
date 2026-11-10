package es.killobyte.bellavista.backend.file;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;

import java.nio.file.Path;

@ConfigurationProperties("bellavista.storage")
public record StorageProperties(@DefaultValue("uploads") Path path) {
}
