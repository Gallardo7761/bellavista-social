package es.killobyte.bellavista.backend;

import es.killobyte.bellavista.backend.auth.TokenResponse;
import es.killobyte.bellavista.backend.moderation.RetentionJob;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.annotation.Import;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.web.client.RestClient;

import javax.imageio.ImageIO;
import java.awt.Color;
import java.awt.Graphics2D;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.stream.Stream;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.atLeastOnce;
import static org.mockito.Mockito.verify;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT, properties = {
        "bellavista.storage.path=target/rules-uploads",
        "bellavista.rules.posts-per-hour=5",
        "bellavista.rules.email-links-per-ip=3"
})
@Import(TestcontainersConfig.class)
@SuppressWarnings("unchecked")
class RulesTests {

    private static final AtomicInteger PEOPLE = new AtomicInteger();

    record PageBody<T>(List<T> content) {
    }

    @DynamicPropertySource
    static void google(DynamicPropertyRegistry registry) {
        registry.add("bellavista.google.client-ids", () -> FakeGoogle.CLIENT_ID);
        registry.add("bellavista.google.jwk-set-uri", FakeGoogle::jwkSetUri);
    }

    @MockitoBean JavaMailSender mail;
    @LocalServerPort int port;
    @Autowired JdbcTemplate jdbc;
    @Autowired RetentionJob retention;
    RestClient http;

    @BeforeEach
    void setUp() {
        http = RestClient.builder()
                .baseUrl("http://localhost:" + port + "/api")
                .defaultStatusHandler(HttpStatusCode::isError, (request, response) -> {})
                .build();
    }

    @Test
    void postsCanOnlyBeEditedForAWhile() {
        TokenResponse ana = person("Ana");
        Map<?, ?> post = post(ana, null, Map.of("body", "Mañana hay mercadillo"));
        Map<?, ?> edited = put(ana, "/posts/" + post.get("id"), Map.of("body", "Mañana hay mercadillo en la plaza")).getBody();
        assertEquals(true, edited.get("edited"));

        jdbc.update("UPDATE bellavista.posts SET created_at = now() - interval '20 minutes' WHERE post_id = ?::uuid", post.get("id"));
        assertEquals(403, put(ana, "/posts/" + post.get("id"), Map.of("body", "Otra vez")).getStatusCode().value());
    }

    @Test
    void onlyBusinessesPublishPromotions() {
        TokenResponse ana = person("Ana");
        assertEquals(403, postStatus(ana, null, Map.of("type", "SELF_PROMOTION", "body", "Oferta")));
        UUID shop = entity(ana, "BUSINESS", "Ferretería Paco");
        UUID bar = entity(ana, "BAR", "Bar Paco");
        assertEquals(201, postStatus(ana, shop, Map.of("type", "SELF_PROMOTION", "body", "Rebajas en tornillos")));
        assertEquals(201, postStatus(ana, bar, Map.of("type", "SELF_PROMOTION", "body", "Hoy, caracoles")));
        UUID club = entity(ana, "CLUB", "Peña Paco");
        assertEquals(403, postStatus(ana, club, Map.of("type", "SELF_PROMOTION", "body", "Rifa")));
    }

    @Test
    void proposalsAreSupportedNotLiked() {
        TokenResponse ana = person("Ana");
        TokenResponse luis = person("Luis");
        assertEquals(400, postStatus(ana, null, Map.of("type", "PROPOSAL", "body", "Sin título")));
        Map<?, ?> proposal = post(ana, null, Map.of("type", "PROPOSAL", "title", "Más bancos", "body", "En la plaza"));
        Map<?, ?> normal = post(ana, null, Map.of("body", "Buenos días"));

        assertEquals(400, status(http.put().uri("/posts/{id}/like", proposal.get("id")).header("Authorization", bearer(luis))));
        assertEquals(204, status(http.put().uri("/posts/{id}/support", proposal.get("id")).header("Authorization", bearer(luis))));
        assertEquals(400, status(http.put().uri("/posts/{id}/support", normal.get("id")).header("Authorization", bearer(luis))));
    }

    @Test
    void issueStatusOnlyMovesForwardAndKeepsHistory() {
        TokenResponse ana = person("Ana");
        TokenResponse admin = admin("Moderadora");
        Map<?, ?> issue = post(ana, null, Map.of("type", "ISSUE", "body", "Bache en Avenida de Jerez"));
        String uri = "/posts/" + issue.get("id") + "/status";

        assertEquals(200, put(ana, uri, Map.of("status", "IN_PROGRESS")).getStatusCode().value());
        assertEquals(400, put(ana, uri, Map.of("status", "OPEN")).getStatusCode().value());
        Map<?, ?> reopened = put(admin, uri, Map.of("status", "OPEN")).getBody();
        assertEquals(3, ((List<?>) reopened.get("statusHistory")).size());
    }

    @Test
    void lostAndFoundCanBeResolved() {
        TokenResponse ana = person("Ana");
        Map<?, ?> lost = post(ana, null, Map.of("type", "LOST", "body", "Se ha perdido un gato naranja"));
        Map<?, ?> normal = post(ana, null, Map.of("body", "Hola"));
        assertNotNull(put(ana, "/posts/" + lost.get("id") + "/resolved", null).getBody().get("resolvedAt"));
        assertEquals(400, put(ana, "/posts/" + normal.get("id") + "/resolved", null).getStatusCode().value());
    }

    @Test
    void postingTooFastIsLimited() {
        TokenResponse ana = person("Ana");
        for (int i = 0; i < 5; i++) {
            assertEquals(201, postStatus(ana, null, Map.of("body", "Mensaje " + i)));
        }
        assertEquals(429, postStatus(ana, null, Map.of("body", "Uno más")));
    }

    @Test
    void repliesHaveOneLevelAndDeletedParentsStayAsPlaceholders() {
        TokenResponse ana = person("Ana");
        TokenResponse luis = person("Luis");
        Map<?, ?> post = post(ana, null, Map.of("body", "¿Alguien sabe a qué hora abre el mercado?"));
        String comments = "/posts/" + post.get("id") + "/comments";

        Map<?, ?> question = postJson(luis, comments, Map.of("body", "A las ocho")).getBody();
        Map<?, ?> reply = postJson(ana, comments, Map.of("body", "Gracias", "parentId", question.get("id"))).getBody();
        assertEquals(400, postJson(luis, comments, Map.of("body", "De nada", "parentId", reply.get("id"))).getStatusCode().value());

        assertEquals(204, status(http.delete().uri("/comments/{id}", question.get("id")).header("Authorization", bearer(luis))));
        List<Map<String, Object>> list = http.get().uri(comments).retrieve().body(new ParameterizedTypeReference<>() {});
        assertEquals(2, list.size());
        assertEquals(true, list.get(0).get("deleted"));
        assertNull(list.get(0).get("body"));
        assertEquals("Gracias", list.get(1).get("body"));

        assertEquals(204, status(http.delete().uri("/posts/{id}", post.get("id")).header("Authorization", bearer(ana))));
        assertEquals(404, postJson(luis, comments, Map.of("body", "¿Y ahora?")).getStatusCode().value());
    }

    @Test
    void entitiesKeepAnOwnerAndUniqueNames() {
        TokenResponse ana = person("Ana");
        TokenResponse luis = person("Luis");
        UUID club = entity(ana, "CLUB", "Club Deportivo Bellavista");
        assertEquals(409, postJson(luis, "/accounts", Map.of("type", "CLUB", "name", "club deportivo BELLAVISTA")).getStatusCode().value());

        String members = "/accounts/" + club + "/members/";
        assertEquals(409, status(http.delete().uri(members + ana.user().id()).header("Authorization", bearer(ana))));
        assertEquals(409, put(ana, members + ana.user().id(), Map.of("role", "EDITOR")).getStatusCode().value());

        assertEquals(404, postJson(ana, "/accounts/" + club + "/members", Map.of("email", "nadie@example.com", "role", "OWNER")).getStatusCode().value());
        assertEquals(201, postJson(ana, "/accounts/" + club + "/members", Map.of("email", luis.user().email(), "role", "OWNER")).getStatusCode().value());
        List<Map<String, Object>> mine = http.get().uri("/accounts/mine").header("Authorization", bearer(luis))
                .retrieve().body(new ParameterizedTypeReference<>() {});
        assertEquals("Club Deportivo Bellavista", ((Map<?, ?>) mine.getFirst().get("account")).get("name"));
        assertEquals("OWNER", mine.getFirst().get("role"));
        assertEquals(204, status(http.delete().uri(members + ana.user().id()).header("Authorization", bearer(ana))));
    }

    @Test
    void eventsAreInTheFutureAndCancellationsAreAnnounced() {
        TokenResponse ana = person("Ana");
        TokenResponse luis = person("Luis");
        Instant past = Instant.now().minus(1, ChronoUnit.DAYS);
        assertEquals(400, postJson(ana, "/events", Map.of("title", "Ayer", "startsAt", past.toString())).getStatusCode().value());

        Instant start = Instant.now().plus(3, ChronoUnit.DAYS);
        Map<?, ?> event = postJson(ana, "/events", Map.of("title", "Velá de Bellavista", "startsAt", start.toString())).getBody();
        assertEquals(204, status(http.put().uri("/events/{id}/interest", event.get("id")).header("Authorization", bearer(luis))));
        assertEquals(204, status(http.delete().uri("/events/{id}", event.get("id")).header("Authorization", bearer(ana))));
        assertEquals(404, status(http.get().uri("/events/{id}", event.get("id"))));

        ArgumentCaptor<SimpleMailMessage> sent = ArgumentCaptor.forClass(SimpleMailMessage.class);
        verify(mail, atLeastOnce()).send(sent.capture());
        assertTrue(sent.getAllValues().stream().anyMatch(m ->
                m.getTo()[0].equals(luis.user().email()) && m.getSubject().contains("Velá de Bellavista")));
    }

    @Test
    void reportsHideContentAndModeratorsReviewIt() {
        TokenResponse ana = person("Ana");
        TokenResponse admin = admin("Moderador");
        Map<?, ?> post = post(ana, null, Map.of("body", "Contenido que molesta"));
        for (int i = 0; i < 3; i++) {
            assertEquals(201, postJson(person("Testigo"), "/reports",
                    Map.of("targetType", "POST", "targetId", post.get("id"), "reason", "OFFENSIVE")).getStatusCode().value());
        }
        assertEquals(404, status(http.get().uri("/posts/{id}", post.get("id"))));
        Map<?, ?> asAuthor = http.get().uri("/posts/{id}", post.get("id")).header("Authorization", bearer(ana)).retrieve().body(Map.class);
        assertEquals(true, asAuthor.get("hidden"));
        assertTrue(sentTo(ana).anyMatch(m -> m.getSubject().startsWith("Hemos ocultado")
                && m.getText().contains("automático") && m.getText().contains("ofensivo")));

        assertEquals(403, status(http.get().uri("/moderation/queue").header("Authorization", bearer(ana))));
        List<Map<String, Object>> queue = http.get().uri("/moderation/queue").header("Authorization", bearer(admin))
                .retrieve().body(new ParameterizedTypeReference<>() {});
        Map<String, Object> item = queue.stream().filter(q -> q.get("targetId").equals(post.get("id"))).findFirst().orElseThrow();
        assertEquals(3, ((Number) item.get("reports")).intValue());
        assertEquals(true, ((Map<?, ?>) item.get("content")).get("hidden"));

        assertEquals(204, status(http.delete().uri("/moderation/content/POST/{id}/hidden", post.get("id")).header("Authorization", bearer(admin))));
        assertEquals(200, status(http.get().uri("/posts/{id}", post.get("id"))));
        assertEquals(204, status(http.put().uri("/moderation/reports/POST/{id}", post.get("id")).header("Authorization", bearer(admin))
                .contentType(MediaType.APPLICATION_JSON).body(Map.of("status", "DISMISSED"))));
        List<Map<String, Object>> after = http.get().uri("/moderation/queue").header("Authorization", bearer(admin))
                .retrieve().body(new ParameterizedTypeReference<>() {});
        assertTrue(after.stream().noneMatch(q -> q.get("targetId").equals(post.get("id"))));
    }

    @Test
    void silencedAccountsCannotWrite() {
        TokenResponse luis = person("Luis");
        TokenResponse admin = admin("Moderadora");
        assertEquals(200, put(admin, "/moderation/accounts/" + luis.user().accountId() + "/suspension", Map.of("days", 7, "reason", "Insultos")).getStatusCode().value());

        ResponseEntity<String> blocked = http.post().uri("/posts").header("Authorization", bearer(luis))
                .contentType(MediaType.APPLICATION_JSON).body(Map.of("body", "Hola")).retrieve().toEntity(String.class);
        assertEquals(403, blocked.getStatusCode().value());
        assertTrue(blocked.getBody().contains("silenciada"));
        assertTrue(blocked.getBody().contains("Insultos"));
        assertTrue(sentTo(luis).anyMatch(m -> m.getSubject().equals("Hemos silenciado tu cuenta") && m.getText().contains("Motivo: Insultos")));
        assertEquals(200, status(http.get().uri("/posts").header("Authorization", bearer(luis))));

        assertEquals(204, status(http.delete().uri("/moderation/accounts/{id}/suspension", luis.user().accountId()).header("Authorization", bearer(admin))));
        assertEquals(201, postStatus(luis, null, Map.of("body", "Ya puedo escribir")));
    }

    @Test
    void deletedContentAndUnusedPhotosArePurged() throws IOException {
        TokenResponse ana = person("Ana");
        Map<?, ?> post = post(ana, null, Map.of("body", "Lo borraré"));
        assertEquals(204, status(http.delete().uri("/posts/{id}", post.get("id")).header("Authorization", bearer(ana))));
        assertEquals(404, status(http.get().uri("/posts/{id}", post.get("id"))));
        assertEquals(1, count("SELECT count(*) FROM bellavista.posts WHERE post_id = ?::uuid", post.get("id")));

        Map<?, ?> photo = upload(ana, jpegWithOrientation(1));
        jdbc.update("UPDATE bellavista.posts SET deleted_at = now() - interval '31 days' WHERE post_id = ?::uuid", post.get("id"));
        jdbc.update("UPDATE bellavista.files SET created_at = now() - interval '2 days' WHERE file_id = ?::uuid", photo.get("id"));
        retention.purge();

        assertEquals(0, count("SELECT count(*) FROM bellavista.posts WHERE post_id = ?::uuid", post.get("id")));
        assertEquals(404, status(http.get().uri("/files/{id}", photo.get("id"))));
    }

    @Test
    void photosLoseTheirMetadataButKeepTheirOrientation() throws IOException {
        TokenResponse ana = person("Ana");
        Map<?, ?> photo = upload(ana, jpegWithOrientation(6));
        byte[] stored = http.get().uri("/files/{id}", photo.get("id")).retrieve().body(byte[].class);
        assertFalse(new String(stored, StandardCharsets.ISO_8859_1).contains("Exif"));
        BufferedImage image = ImageIO.read(new ByteArrayInputStream(stored));
        assertEquals(50, image.getWidth());
        assertEquals(100, image.getHeight());
    }

    @Test
    void placesComeFromTheDatabase() {
        List<Map<String, Object>> places = http.get().uri("/places").retrieve().body(new ParameterizedTypeReference<>() {});
        assertEquals(10, places.size());
        assertTrue(places.stream().anyMatch(p -> p.get("slug").equals("abastos") && p.get("type").equals("BUSINESS")));
    }

    @Test
    void searchFindsPostsEntitiesAndPlaces() {
        TokenResponse ana = person("Ana");
        Map<?, ?> post = post(ana, null, Map.of("body", "La farola de la calle Altares está fundida"));
        entity(ana, "ASSOCIATION", "Asociación Farolillos");
        Map<?, ?> found = http.get().uri("/search?q=FAROL").retrieve().body(Map.class);
        assertTrue(((List<Map<String, Object>>) found.get("posts")).stream().anyMatch(p -> p.get("id").equals(post.get("id"))));
        assertTrue(((List<Map<String, Object>>) found.get("accounts")).stream().anyMatch(a -> a.get("name").equals("Asociación Farolillos")));
        Map<?, ?> places = http.get().uri("/search?q=mercado").retrieve().body(Map.class);
        assertEquals("abastos", ((List<Map<String, Object>>) places.get("places")).getFirst().get("slug"));
        assertTrue(((List<?>) http.get().uri("/search?q=a").retrieve().body(Map.class).get("posts")).isEmpty());
    }

    @Test
    void recurringEventsListTheirNextDates() {
        TokenResponse ana = person("Ana");
        ZonedDateTime first = ZonedDateTime.now(ZoneId.of("Europe/Madrid")).plusDays(1).withHour(18).withMinute(0).withSecond(0).withNano(0);
        Map<String, Object> request = Map.of("title", "Taller de costura", "startsAt", first.toInstant().toString(),
                "repeat", "WEEKLY", "repeatUntil", first.toLocalDate().plusDays(30).toString());
        Map<?, ?> event = postJson(ana, "/events", request).getBody();
        List<String> dates = (List<String>) event.get("occurrences");
        assertEquals(5, dates.size());
        ZonedDateTime second = Instant.parse(dates.get(1)).atZone(ZoneId.of("Europe/Madrid"));
        assertEquals(first.plusWeeks(1).toLocalDate(), second.toLocalDate());
        assertEquals(18, second.getHour());

        List<Map<String, Object>> upcoming = http.get().uri("/events").retrieve().body(new ParameterizedTypeReference<>() {});
        assertTrue(upcoming.stream().anyMatch(e -> e.get("id").equals(event.get("id"))));

        Map<String, Object> bad = Map.of("title", "Mal", "startsAt", first.toInstant().toString(), "repeatUntil", first.toLocalDate().plusDays(5).toString());
        assertEquals(400, postJson(ana, "/events", bad).getStatusCode().value());
    }

    @Test
    void emailLinksAreLimitedPerConnection() {
        for (int i = 0; i < 3; i++) {
            assertEquals(202, status(http.post().uri("/auth/email").contentType(MediaType.APPLICATION_JSON).body(Map.of("email", "ip" + i + "@example.com"))));
        }
        assertEquals(429, status(http.post().uri("/auth/email").contentType(MediaType.APPLICATION_JSON).body(Map.of("email", "otra@example.com"))));
    }

    private Stream<SimpleMailMessage> sentTo(TokenResponse who) {
        ArgumentCaptor<SimpleMailMessage> sent = ArgumentCaptor.forClass(SimpleMailMessage.class);
        verify(mail, atLeastOnce()).send(sent.capture());
        return sent.getAllValues().stream().filter(m -> m.getTo()[0].equals(who.user().email()));
    }

    private TokenResponse person(String name) {
        int n = PEOPLE.incrementAndGet();
        return http.post().uri("/auth/google").contentType(MediaType.APPLICATION_JSON)
                .body(Map.of("idToken", FakeGoogle.idToken("rules-" + n, "persona" + n + "@example.com", name)))
                .retrieve().body(TokenResponse.class);
    }

    private TokenResponse admin(String name) {
        TokenResponse user = person(name);
        jdbc.update("UPDATE bellavista.users SET role = 'ADMIN' WHERE user_id = ?::uuid", user.user().id().toString());
        return http.post().uri("/auth/refresh").header("Authorization", bearer(user)).retrieve().body(TokenResponse.class);
    }

    private UUID entity(TokenResponse owner, String type, String name) {
        Map<?, ?> account = postJson(owner, "/accounts", Map.of("type", type, "name", name)).getBody();
        return UUID.fromString((String) account.get("id"));
    }

    private Map<?, ?> post(TokenResponse author, UUID as, Map<String, Object> body) {
        ResponseEntity<Map> response = postJson(author, as == null ? "/posts" : "/posts?as=" + as, body);
        assertEquals(201, response.getStatusCode().value());
        return response.getBody();
    }

    private int postStatus(TokenResponse author, UUID as, Map<String, Object> body) {
        return postJson(author, as == null ? "/posts" : "/posts?as=" + as, body).getStatusCode().value();
    }

    private ResponseEntity<Map> postJson(TokenResponse token, String uri, Map<String, Object> body) {
        return http.post().uri(uri).header("Authorization", bearer(token))
                .contentType(MediaType.APPLICATION_JSON).body(body).retrieve().toEntity(Map.class);
    }

    private ResponseEntity<Map> put(TokenResponse token, String uri, Map<String, Object> body) {
        var request = http.put().uri(uri).header("Authorization", bearer(token));
        if (body != null) request.contentType(MediaType.APPLICATION_JSON).body(body);
        return request.retrieve().toEntity(Map.class);
    }

    private Map<?, ?> upload(TokenResponse token, byte[] jpeg) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.IMAGE_JPEG);
        LinkedMultiValueMap<String, Object> parts = new LinkedMultiValueMap<>();
        parts.add("file", new HttpEntity<>(new ByteArrayResource(jpeg) {
            @Override
            public String getFilename() {
                return "foto.jpg";
            }
        }, headers));
        return http.post().uri("/files").header("Authorization", bearer(token))
                .contentType(MediaType.MULTIPART_FORM_DATA).body(parts).retrieve().body(Map.class);
    }

    private int count(String sql, Object id) {
        return jdbc.queryForObject(sql, Integer.class, id.toString());
    }

    private static byte[] jpegWithOrientation(int orientation) throws IOException {
        BufferedImage image = new BufferedImage(100, 50, BufferedImage.TYPE_INT_RGB);
        Graphics2D g = image.createGraphics();
        g.setColor(Color.ORANGE);
        g.fillRect(0, 0, 100, 50);
        g.dispose();
        ByteArrayOutputStream plain = new ByteArrayOutputStream();
        ImageIO.write(image, "jpeg", plain);
        byte[] jpeg = plain.toByteArray();

        byte[] exif = "Exif\0\0".getBytes(StandardCharsets.US_ASCII);
        byte[] tiff = {'M', 'M', 0, 42, 0, 0, 0, 8, 0, 1, 0x01, 0x12, 0, 3, 0, 0, 0, 1, 0, (byte) orientation, 0, 0, 0, 0, 0, 0};
        int length = 2 + exif.length + tiff.length;
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        out.write(new byte[]{(byte) 0xFF, (byte) 0xD8, (byte) 0xFF, (byte) 0xE1, (byte) (length >> 8), (byte) length});
        out.write(exif);
        out.write(tiff);
        out.write(jpeg, 2, jpeg.length - 2);
        return out.toByteArray();
    }

    private static String bearer(TokenResponse token) {
        return "Bearer " + token.token();
    }

    private static int status(RestClient.RequestHeadersSpec<?> request) {
        return request.retrieve().toBodilessEntity().getStatusCode().value();
    }
}
