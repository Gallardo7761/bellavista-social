package es.killobyte.bellavista.backend.auth;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import es.killobyte.bellavista.backend.account.SignInResult;
import es.killobyte.bellavista.backend.account.UserResponse;
import es.killobyte.bellavista.backend.account.UserService;
import es.killobyte.bellavista.backend.common.RulesProperties;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {
    private final UserService users;
    private final TokenService tokens;
    private final GoogleTokenVerifier google;
    private final EmailLoginService emailLogin;
    private final IpRateLimiter ipLimiter;
    private final RulesProperties rules;

    @PostMapping("/google")
    public TokenResponse signInWithGoogle(@Valid @RequestBody GoogleSignInRequest request) {
        GoogleIdentity identity = google.verify(request.idToken());
        SignInResult result = users.signInWithGoogle(identity.subject(), identity.email(), identity.name());
        return tokens.issue(result.user(), result.created());
    }

    @PostMapping("/email")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public void requestEmailLink(@Valid @RequestBody EmailLinkRequest request, HttpServletRequest http) {
        ipLimiter.check(http.getRemoteAddr(), rules.emailLinksPerIp(), "Se han pedido demasiados enlaces desde esta conexión. Inténtalo dentro de un rato");
        emailLogin.sendLink(request.email());
    }

    @PostMapping("/email/verify")
    public TokenResponse verifyEmailLink(@Valid @RequestBody EmailLinkVerifyRequest request) {
        SignInResult result = users.signInWithEmail(emailLogin.consume(request.token()));
        return tokens.issue(result.user(), result.created());
    }

    @PostMapping("/refresh")
    public TokenResponse refresh(@AuthenticationPrincipal Jwt jwt) {
        return tokens.issue(users.findById(CurrentUser.userId(jwt)), false);
    }

    @GetMapping("/me")
    public UserResponse me(@AuthenticationPrincipal Jwt jwt) {
        return users.findById(CurrentUser.userId(jwt));
    }

    @PutMapping("/me/preferences")
    public UserResponse updatePreferences(@RequestBody Map<String, Object> preferences, @AuthenticationPrincipal Jwt jwt) {
        return users.updatePreferences(CurrentUser.userId(jwt), preferences);
    }

    @DeleteMapping("/me")
    public ResponseEntity<Void> deleteMe(@AuthenticationPrincipal Jwt jwt) {
        users.delete(CurrentUser.userId(jwt));
        return ResponseEntity.noContent().build();
    }
}
