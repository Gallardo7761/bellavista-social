package es.killobyte.bellavista.backend.auth;

import es.killobyte.bellavista.backend.common.TooManyRequestsException;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class IpRateLimiter {
    private static final Duration WINDOW = Duration.ofHours(1);

    private final Map<String, Deque<Instant>> hits = new ConcurrentHashMap<>();

    public void check(String ip, int maxPerHour, String message) {
        Instant now = Instant.now();
        Deque<Instant> times = hits.computeIfAbsent(ip, key -> new ArrayDeque<>());
        synchronized (times) {
            while (!times.isEmpty() && times.peekFirst().isBefore(now.minus(WINDOW))) {
                times.pollFirst();
            }
            if (times.size() >= maxPerHour) {
                throw new TooManyRequestsException(message);
            }
            times.addLast(now);
        }
    }

    @Scheduled(fixedRate = 3_600_000)
    public void forgetOld() {
        Instant limit = Instant.now().minus(WINDOW);
        hits.entrySet().removeIf(entry -> {
            synchronized (entry.getValue()) {
                return entry.getValue().isEmpty() || entry.getValue().peekLast().isBefore(limit);
            }
        });
    }
}
