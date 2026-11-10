package es.killobyte.bellavista.backend.auth;

import org.springframework.security.oauth2.jwt.Jwt;

import java.util.List;
import java.util.UUID;

public final class CurrentUser {
    static final String ACCOUNT_CLAIM = "account";

    private CurrentUser() {
    }

    public static UUID userId(Jwt jwt) {
        return UUID.fromString(jwt.getSubject());
    }

    public static UUID accountId(Jwt jwt) {
        return UUID.fromString(jwt.getClaimAsString(ACCOUNT_CLAIM));
    }

    public static UUID actingAs(Jwt jwt, UUID as) {
        return as != null ? as : accountId(jwt);
    }

    public static boolean isAdmin(Jwt jwt) {
        List<String> roles = jwt.getClaimAsStringList("roles");
        return roles != null && roles.contains("ADMIN");
    }

    public static UUID viewer(Jwt jwt) {
        return jwt == null ? null : accountId(jwt);
    }
}
