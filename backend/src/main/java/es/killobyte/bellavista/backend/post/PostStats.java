package es.killobyte.bellavista.backend.post;

public record PostStats(
        long likes,
        long supports,
        long reposts,
        long comments,
        boolean liked,
        boolean supported,
        boolean reposted
) {
}
