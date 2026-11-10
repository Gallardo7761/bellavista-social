package es.killobyte.bellavista.backend;

import org.springframework.boot.autoconfigure.condition.ConditionalOnExpression;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.context.annotation.Bean;
import org.testcontainers.postgresql.PostgreSQLContainer;

/**
 * En local arranca Postgres con Testcontainers. En el CI de Gitea el job no llega a los puertos de los
 * contenedores que arrancaría, así que usa el service del workflow que le llega en SPRING_DATASOURCE_URL.
 */
@TestConfiguration(proxyBeanMethods = false)
public class TestcontainersConfig {
    @Bean
    @ServiceConnection
    @ConditionalOnExpression("'${SPRING_DATASOURCE_URL:}'.isEmpty()")
    PostgreSQLContainer postgres() {
        return new PostgreSQLContainer("postgres:18");
    }
}
