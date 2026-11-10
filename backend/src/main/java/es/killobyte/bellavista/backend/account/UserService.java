package es.killobyte.bellavista.backend.account;

import lombok.RequiredArgsConstructor;
import es.killobyte.bellavista.backend.common.ConflictException;
import es.killobyte.bellavista.backend.common.NotFoundException;
import es.killobyte.bellavista.backend.file.StoredFileService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class UserService {
    private static final String DEFAULT_NAME = "Vecino";

    private final UserRepository users;
    private final AccountRepository accounts;
    private final StoredFileService files;

    public UserResponse findById(UUID userId) {
        return UserResponse.from(get(userId));
    }

    @Transactional
    public SignInResult signInWithGoogle(String subject, String email, String name) {
        String normalized = normalize(email);
        var bySubject = users.findByGoogleSubject(subject);
        if (bySubject.isPresent()) {
            User user = bySubject.get();
            if (!user.getEmail().equals(normalized) && !users.existsByEmail(normalized)) {
                user.setEmail(normalized);
            }
            return new SignInResult(UserResponse.from(user), false);
        }
        var byEmail = users.findByEmail(normalized);
        if (byEmail.isPresent()) {
            User user = byEmail.get();
            if (user.getGoogleSubject() != null) {
                throw new ConflictException("Ese correo ya está asociado a otra cuenta de Google");
            }
            user.setGoogleSubject(subject);
            return new SignInResult(UserResponse.from(user), false);
        }
        User user = create(normalized, name);
        user.setGoogleSubject(subject);
        return new SignInResult(UserResponse.from(users.saveAndFlush(user)), true);
    }

    @Transactional
    public SignInResult signInWithEmail(String email) {
        String normalized = normalize(email);
        return users.findByEmail(normalized)
                .map(user -> new SignInResult(UserResponse.from(user), false))
                .orElseGet(() -> new SignInResult(UserResponse.from(users.saveAndFlush(create(normalized, null))), true));
    }

    @Transactional
    public UserResponse updatePreferences(UUID userId, Map<String, Object> preferences) {
        User user = get(userId);
        user.setPreferences(new HashMap<>(preferences));
        return UserResponse.from(users.saveAndFlush(user));
    }

    @Transactional
    public void delete(UUID userId) {
        User user = get(userId);
        files.deleteAllUploadedBy(userId);
        accounts.delete(user.getAccount());
    }

    private User create(String email, String name) {
        Account account = new Account();
        account.setName(displayName(name));
        User user = new User();
        user.setAccount(accounts.save(account));
        user.setEmail(email);
        return user;
    }

    private User get(UUID userId) {
        return users.findById(userId).orElseThrow(() -> new NotFoundException("Usuario no encontrado"));
    }

    private static String normalize(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    private static String displayName(String name) {
        if (name == null || name.isBlank()) return DEFAULT_NAME;
        String trimmed = name.trim();
        return trimmed.length() > 255 ? trimmed.substring(0, 255) : trimmed;
    }
}
