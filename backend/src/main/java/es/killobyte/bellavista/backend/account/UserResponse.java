package es.killobyte.bellavista.backend.account;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;

public record UserResponse(UUID id, UUID accountId, String email, UserRole role, Map<String, Object> preferences, Instant createdAt) {
    public static UserResponse from(User user) {
        return new UserResponse(user.getId(), user.getAccount().getId(), user.getEmail(), user.getRole(), user.getPreferences(), user.getCreatedAt());
    }
}
