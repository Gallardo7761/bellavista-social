package es.killobyte.bellavista.backend;

import es.killobyte.bellavista.backend.auth.TokenResponse;
import es.killobyte.bellavista.backend.comment.CommentResponse;
import es.killobyte.bellavista.backend.file.FileResponse;
import es.killobyte.bellavista.backend.post.IssueStatus;
import es.killobyte.bellavista.backend.post.PostResponse;
import es.killobyte.bellavista.backend.post.PostType;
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
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.web.client.RestClient;

import java.util.Base64;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.verify;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT, properties = "bellavista.storage.path=target/test-uploads")
@Import(TestcontainersConfig.class)
class ApiTests {

    private static final byte[] PNG = Base64.getDecoder().decode(
            "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==");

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
    RestClient http;

    @BeforeEach
    void setUp() {
        http = RestClient.builder()
                .baseUrl("http://localhost:" + port + "/api")
                .defaultStatusHandler(HttpStatusCode::isError, (request, response) -> {})
                .build();
    }

    @Test
    void neighbourhoodFlow() {
        TokenResponse ana = google("google-ana", "Ana@Example.com", "Ana");
        assertTrue(ana.newUser());
        assertEquals("ana@example.com", ana.user().email());
        TokenResponse again = google("google-ana", "ana@example.com", "Ana");
        assertFalse(again.newUser());
        assertEquals(ana.user().id(), again.user().id());
        TokenResponse luis = google("google-luis", "luis@example.com", "Luis");

        assertEquals(401, status(http.post().uri("/auth/google").contentType(MediaType.APPLICATION_JSON)
                .body(Map.of("idToken", FakeGoogle.idToken("google-eva", "eva@example.com", "Eva", "otra-app")))));
        assertEquals(401, status(http.post().uri("/auth/google").contentType(MediaType.APPLICATION_JSON)
                .body(Map.of("idToken", "esto-no-es-un-token"))));
        assertEquals(400, status(http.post().uri("/auth/google").contentType(MediaType.APPLICATION_JSON)
                .body(Map.of("idToken", ""))));
        assertEquals(400, status(http.post().uri("/posts").header("Authorization", bearer(ana))
                .contentType(MediaType.APPLICATION_JSON).body(Map.of("body", ""))));

        FileResponse photo = upload(ana);
        assertEquals("image/png", http.get().uri("/files/{id}", photo.id()).retrieve().toEntity(byte[].class).getHeaders().getContentType().toString());

        PostResponse post = http.post().uri("/posts").header("Authorization", bearer(ana))
                .contentType(MediaType.APPLICATION_JSON)
                .body(Map.of("type", "ISSUE", "body", "Farola fundida en la calle Altares", "attachmentIds", List.of(photo.id())))
                .retrieve().body(PostResponse.class);
        assertEquals(IssueStatus.OPEN, post.status());
        assertEquals(1, post.attachments().size());

        assertEquals(403, status(http.post().uri("/posts").header("Authorization", bearer(luis))
                .contentType(MediaType.APPLICATION_JSON)
                .body(Map.of("body", "Robo la foto", "attachmentIds", List.of(photo.id())))));

        assertEquals(204, status(http.put().uri("/posts/{id}/like", post.id()).header("Authorization", bearer(luis))));
        CommentResponse comment = http.post().uri("/posts/{id}/comments", post.id()).header("Authorization", bearer(luis))
                .contentType(MediaType.APPLICATION_JSON).body(Map.of("body", "Ya está avisado"))
                .retrieve().body(CommentResponse.class);

        List<PostResponse> feed = http.get().uri("/posts").retrieve().body(new ParameterizedTypeReference<PageBody<PostResponse>>() {}).content();
        PostResponse inFeed = feed.stream().filter(p -> p.id().equals(post.id())).findFirst().orElseThrow();
        assertEquals("Ana", inFeed.author().name());
        assertEquals(1, inFeed.stats().likes());
        assertFalse(inFeed.stats().liked());
        assertTrue(http.get().uri("/posts/{id}", post.id()).header("Authorization", bearer(luis)).retrieve().body(PostResponse.class).stats().liked());

        assertEquals(401, status(http.put().uri("/posts/{id}/like", post.id())));
        assertEquals(403, status(http.put().uri("/posts/{id}", post.id()).header("Authorization", bearer(luis))
                .contentType(MediaType.APPLICATION_JSON).body(Map.of("body", "Editado por otro"))));
        assertEquals(403, status(http.put().uri("/posts/{id}/status", post.id()).header("Authorization", bearer(luis))
                .contentType(MediaType.APPLICATION_JSON).body(Map.of("status", "RESOLVED"))));
        assertEquals(200, status(http.put().uri("/posts/{id}/status", post.id()).header("Authorization", bearer(ana))
                .contentType(MediaType.APPLICATION_JSON).body(Map.of("status", "IN_PROGRESS"))));

        Map<?, ?> report = http.post().uri("/reports").header("Authorization", bearer(luis))
                .contentType(MediaType.APPLICATION_JSON).body(Map.of("targetType", "POST", "targetId", post.id(), "reason", "SPAM"))
                .retrieve().body(Map.class);
        Map<?, ?> sameReport = http.post().uri("/reports").header("Authorization", bearer(luis))
                .contentType(MediaType.APPLICATION_JSON).body(Map.of("targetType", "POST", "targetId", post.id(), "reason", "OTHER"))
                .retrieve().body(Map.class);
        assertEquals(report.get("id"), sameReport.get("id"));
        assertEquals(404, status(http.post().uri("/reports").header("Authorization", bearer(luis))
                .contentType(MediaType.APPLICATION_JSON).body(Map.of("targetType", "COMMENT", "targetId", UUID.randomUUID(), "reason", "SPAM"))));
        assertEquals(401, status(http.post().uri("/reports")
                .contentType(MediaType.APPLICATION_JSON).body(Map.of("targetType", "POST", "targetId", post.id(), "reason", "SPAM"))));
        assertEquals(403, status(http.get().uri("/reports").header("Authorization", bearer(luis))));
        assertEquals(204, status(http.put().uri("/comments/{id}/hidden", comment.id()).header("Authorization", bearer(ana))));
        assertEquals(0, http.get().uri("/posts/{id}/comments", post.id()).retrieve().body(List.class).size());

        jdbc.update("UPDATE bellavista.users SET role = 'ADMIN' WHERE email = 'luis@example.com'");
        TokenResponse admin = google("google-luis", "luis@example.com", "Luis");
        PostResponse resolved = http.put().uri("/posts/{id}/status", post.id()).header("Authorization", bearer(admin))
                .contentType(MediaType.APPLICATION_JSON).body(Map.of("status", "RESOLVED"))
                .retrieve().body(PostResponse.class);
        assertEquals(IssueStatus.RESOLVED, resolved.status());

        List<Map<String, Object>> open = http.get().uri("/reports?status=OPEN").header("Authorization", bearer(admin))
                .retrieve().body(new ParameterizedTypeReference<PageBody<Map<String, Object>>>() {}).content();
        assertEquals(1, open.size());
        Map<?, ?> dismissed = http.put().uri("/reports/{id}", report.get("id")).header("Authorization", bearer(admin))
                .contentType(MediaType.APPLICATION_JSON).body(Map.of("status", "DISMISSED"))
                .retrieve().body(Map.class);
        assertEquals("DISMISSED", dismissed.get("status"));
        assertNotNull(dismissed.get("resolvedAt"));

        Map<?, ?> entity = http.post().uri("/accounts").header("Authorization", bearer(ana))
                .contentType(MediaType.APPLICATION_JSON).body(Map.of("type", "ASSOCIATION", "name", "AVV Bellavista"))
                .retrieve().body(Map.class);
        UUID entityId = UUID.fromString((String) entity.get("id"));
        PostResponse asEntity = http.post().uri("/posts?as={id}", entityId).header("Authorization", bearer(ana))
                .contentType(MediaType.APPLICATION_JSON).body(Map.of("type", PostType.PROPOSAL, "title", "Más bancos", "body", "En la plaza del mercado"))
                .retrieve().body(PostResponse.class);
        assertEquals("AVV Bellavista", asEntity.author().name());
        assertEquals(403, status(http.post().uri("/posts?as={id}", entityId).header("Authorization", bearer(luis))
                .contentType(MediaType.APPLICATION_JSON).body(Map.of("body", "Suplantando"))));

        assertEquals(204, status(http.delete().uri("/auth/me").header("Authorization", bearer(ana))));
        assertEquals(404, status(http.get().uri("/files/{id}", photo.id())));
        assertEquals(0, http.get().uri("/posts").retrieve().body(new ParameterizedTypeReference<PageBody<PostResponse>>() {}).content().stream()
                .filter(p -> p.author().id().equals(ana.user().accountId())).count());
    }

    @Test
    void emailLink() {
        assertEquals(202, status(http.post().uri("/auth/email").contentType(MediaType.APPLICATION_JSON).body(Map.of("email", "Eva@Example.com"))));
        ArgumentCaptor<SimpleMailMessage> sent = ArgumentCaptor.forClass(SimpleMailMessage.class);
        verify(mail).send(sent.capture());
        assertArrayEquals(new String[]{"eva@example.com"}, sent.getValue().getTo());
        Matcher link = Pattern.compile("#/entrar\\?enlace=([A-Za-z0-9_-]+)").matcher(sent.getValue().getText());
        assertTrue(link.find());
        String token = link.group(1);

        TokenResponse eva = http.post().uri("/auth/email/verify").contentType(MediaType.APPLICATION_JSON)
                .body(Map.of("token", token)).retrieve().body(TokenResponse.class);
        assertTrue(eva.newUser());
        assertEquals("eva@example.com", eva.user().email());
        assertEquals(401, status(http.post().uri("/auth/email/verify").contentType(MediaType.APPLICATION_JSON).body(Map.of("token", token))));
        assertEquals(401, status(http.post().uri("/auth/email/verify").contentType(MediaType.APPLICATION_JSON).body(Map.of("token", "inventado"))));

        TokenResponse viaGoogle = google("google-eva", "eva@example.com", "Eva");
        assertFalse(viaGoogle.newUser());
        assertEquals(eva.user().id(), viaGoogle.user().id());

        assertEquals(202, status(http.post().uri("/auth/email").contentType(MediaType.APPLICATION_JSON).body(Map.of("email", "eva@example.com"))));
        assertEquals(202, status(http.post().uri("/auth/email").contentType(MediaType.APPLICATION_JSON).body(Map.of("email", "eva@example.com"))));
        assertEquals(429, status(http.post().uri("/auth/email").contentType(MediaType.APPLICATION_JSON).body(Map.of("email", "eva@example.com"))));
        assertEquals(400, status(http.post().uri("/auth/email").contentType(MediaType.APPLICATION_JSON).body(Map.of("email", "no-es-un-correo"))));
    }

    private TokenResponse google(String subject, String email, String name) {
        return http.post().uri("/auth/google").contentType(MediaType.APPLICATION_JSON)
                .body(Map.of("idToken", FakeGoogle.idToken(subject, email, name)))
                .retrieve().body(TokenResponse.class);
    }

    private FileResponse upload(TokenResponse token) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.IMAGE_PNG);
        LinkedMultiValueMap<String, Object> parts = new LinkedMultiValueMap<>();
        parts.add("file", new HttpEntity<>(new ByteArrayResource(PNG) {
            @Override
            public String getFilename() {
                return "farola.png";
            }
        }, headers));
        return http.post().uri("/files").header("Authorization", bearer(token))
                .contentType(MediaType.MULTIPART_FORM_DATA).body(parts)
                .retrieve().body(FileResponse.class);
    }

    private static String bearer(TokenResponse token) {
        return "Bearer " + token.token();
    }

    private static int status(RestClient.RequestHeadersSpec<?> request) {
        return request.retrieve().toBodilessEntity().getStatusCode().value();
    }
}
