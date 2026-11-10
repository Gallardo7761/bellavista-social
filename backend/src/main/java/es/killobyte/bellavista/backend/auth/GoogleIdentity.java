package es.killobyte.bellavista.backend.auth;

public record GoogleIdentity(String subject, String email, String name) {
}
