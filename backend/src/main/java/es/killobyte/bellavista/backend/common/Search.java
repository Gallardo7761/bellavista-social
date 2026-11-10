package es.killobyte.bellavista.backend.common;

import java.util.Locale;

public final class Search {
    private Search() {
    }

    public static String pattern(String query) {
        return "%" + query.trim().toLowerCase(Locale.ROOT).replaceAll("[%_\\\\]", "") + "%";
    }
}
