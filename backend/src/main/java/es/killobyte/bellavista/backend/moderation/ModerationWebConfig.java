package es.killobyte.bellavista.backend.moderation;

import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
@RequiredArgsConstructor
public class ModerationWebConfig implements WebMvcConfigurer {
    private final SuspensionInterceptor suspension;

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(suspension).excludePathPatterns("/auth/**");
    }
}
