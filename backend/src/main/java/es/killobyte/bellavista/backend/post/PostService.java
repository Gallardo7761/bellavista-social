package es.killobyte.bellavista.backend.post;

import lombok.RequiredArgsConstructor;
import es.killobyte.bellavista.backend.account.Account;
import es.killobyte.bellavista.backend.account.AccountRepository;
import es.killobyte.bellavista.backend.account.AccountType;
import es.killobyte.bellavista.backend.account.UserRepository;
import es.killobyte.bellavista.backend.comment.CommentRepository;
import es.killobyte.bellavista.backend.common.BadRequestException;
import es.killobyte.bellavista.backend.common.ForbiddenException;
import es.killobyte.bellavista.backend.common.NotFoundException;
import es.killobyte.bellavista.backend.common.RulesProperties;
import es.killobyte.bellavista.backend.common.Search;
import es.killobyte.bellavista.backend.common.TooManyRequestsException;
import es.killobyte.bellavista.backend.file.FileResponse;
import es.killobyte.bellavista.backend.file.StoredFile;
import es.killobyte.bellavista.backend.file.StoredFileRepository;
import es.killobyte.bellavista.backend.place.PlaceRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class PostService {
    private final PostRepository posts;
    private final PostAttachmentRepository attachments;
    private final PostLikeRepository likes;
    private final PostSupportRepository supports;
    private final RepostRepository reposts;
    private final IssueStatusChangeRepository statusChanges;
    private final CommentRepository comments;
    private final AccountRepository accounts;
    private final UserRepository users;
    private final PlaceRepository places;
    private final StoredFileRepository files;
    private final RulesProperties rules;

    public Page<PostResponse> feed(Pageable pageable, UUID viewerId) {
        return posts.findVisible(pageable).map(post -> toResponse(post, viewerId));
    }

    public Page<PostResponse> byAuthor(UUID authorId, Pageable pageable, UUID viewerId) {
        return posts.findVisibleByAuthor(authorId, pageable).map(post -> toResponse(post, viewerId));
    }

    public Page<PostResponse> byType(PostType type, Pageable pageable, UUID viewerId) {
        return posts.findVisibleByType(type, pageable).map(post -> toResponse(post, viewerId));
    }

    public Page<PostResponse> byPlace(UUID placeId, Pageable pageable, UUID viewerId) {
        return posts.findVisibleByPlace(placeId, pageable).map(post -> toResponse(post, viewerId));
    }

    public List<PostResponse> search(String query, UUID viewerId) {
        return posts.search(Search.pattern(query), PageRequest.of(0, 20)).stream()
                .map(post -> toResponse(post, viewerId))
                .toList();
    }

    public PostResponse findById(UUID postId, UUID viewerId) {
        Post post = get(postId);
        if (post.getHiddenAt() != null && !post.getAuthor().getId().equals(viewerId)) {
            throw notFound();
        }
        return toResponse(post, viewerId);
    }

    @Transactional
    public PostResponse create(UUID authorId, UUID userId, PostRequest request) {
        Account author = accounts.findById(authorId).orElseThrow(() -> new NotFoundException("Cuenta no encontrada"));
        Instant now = Instant.now();
        if (posts.countByAuthorIdAndCreatedAtAfter(authorId, now.minus(Duration.ofHours(1))) >= rules.postsPerHour()) {
            throw new TooManyRequestsException("Has publicado mucho en poco tiempo. Espera un rato antes de publicar otra vez");
        }
        PostType type = request.type() == null ? PostType.NORMAL : request.type();
        if (type == PostType.SELF_PROMOTION && author.getType() != AccountType.BUSINESS && author.getType() != AccountType.BAR) {
            throw new ForbiddenException("Solo los bares y comercios pueden publicar promociones");
        }
        Post post = new Post();
        post.setAuthor(author);
        post.setType(type);
        apply(post, request);
        if (type == PostType.ISSUE) post.setStatus(IssueStatus.OPEN);
        posts.saveAndFlush(post);
        if (type == PostType.ISSUE) statusChanges.save(new IssueStatusChange(post, IssueStatus.OPEN, users.getReferenceById(userId)));
        replaceAttachments(post, request.attachmentIds(), userId);
        return toResponse(post, authorId);
    }

    @Transactional
    public PostResponse update(UUID postId, UUID userId, boolean admin, PostRequest request) {
        Post post = get(postId);
        if (!admin && post.getCreatedAt().plus(rules.editWindow()).isBefore(Instant.now())) {
            throw new ForbiddenException("Solo se puede editar durante los primeros %d minutos".formatted(rules.editWindow().toMinutes()));
        }
        apply(post, request);
        post.setEditedAt(Instant.now());
        if (request.attachmentIds() != null) {
            attachments.deleteByPostId(postId);
            attachments.flush();
            replaceAttachments(post, request.attachmentIds(), userId);
        }
        return toResponse(posts.saveAndFlush(post), post.getAuthor().getId());
    }

    @Transactional
    public PostResponse changeStatus(UUID postId, IssueStatus status, UUID userId, boolean admin) {
        Post post = get(postId);
        if (post.getType() != PostType.ISSUE) {
            throw new BadRequestException("Solo los problemas de la calle tienen estado");
        }
        if (status == post.getStatus()) {
            return toResponse(post, null);
        }
        if (!admin && status.ordinal() < post.getStatus().ordinal()) {
            throw new BadRequestException("El estado de un problema solo puede avanzar");
        }
        post.setStatus(status);
        statusChanges.save(new IssueStatusChange(post, status, users.getReferenceById(userId)));
        return toResponse(posts.saveAndFlush(post), null);
    }

    @Transactional
    public PostResponse setResolved(UUID postId, boolean resolved) {
        Post post = get(postId);
        if (post.getType() != PostType.LOST) {
            throw new BadRequestException("Solo los perdidos y encontrados se marcan como resueltos");
        }
        post.setResolvedAt(resolved ? Instant.now() : null);
        return toResponse(posts.saveAndFlush(post), null);
    }

    @Transactional
    public void delete(UUID postId) {
        get(postId).setDeletedAt(Instant.now());
    }

    @Transactional
    public void like(UUID postId, UUID accountId) {
        Post post = getVisible(postId);
        if (post.getType() == PostType.PROPOSAL) {
            throw new BadRequestException("Las propuestas se apoyan, no llevan me gusta");
        }
        if (!likes.existsById(new PostLikeId(postId, accountId))) {
            likes.save(new PostLike(post, accounts.getReferenceById(accountId)));
        }
    }

    @Transactional
    public void unlike(UUID postId, UUID accountId) {
        likes.deleteById(new PostLikeId(postId, accountId));
    }

    @Transactional
    public void support(UUID postId, UUID accountId) {
        Post post = getVisible(postId);
        if (post.getType() != PostType.PROPOSAL) {
            throw new BadRequestException("Solo se pueden apoyar propuestas");
        }
        if (!supports.existsById(new PostSupportId(postId, accountId))) {
            supports.save(new PostSupport(post, accounts.getReferenceById(accountId)));
        }
    }

    @Transactional
    public void unsupport(UUID postId, UUID accountId) {
        supports.deleteById(new PostSupportId(postId, accountId));
    }

    @Transactional
    public void repost(UUID postId, UUID accountId) {
        Post post = getVisible(postId);
        if (!reposts.existsById(new RepostId(postId, accountId))) {
            reposts.save(new Repost(post, accounts.getReferenceById(accountId)));
        }
    }

    @Transactional
    public void unrepost(UUID postId, UUID accountId) {
        reposts.deleteById(new RepostId(postId, accountId));
    }

    private void replaceAttachments(Post post, List<UUID> fileIds, UUID userId) {
        if (fileIds == null) return;
        short position = 0;
        for (UUID fileId : fileIds) {
            StoredFile file = files.findById(fileId).orElseThrow(() -> new NotFoundException("Archivo no encontrado"));
            if (file.getUploadedBy() == null || !file.getUploadedBy().getId().equals(userId)) {
                throw new ForbiddenException("Solo puedes adjuntar archivos que hayas subido tú");
            }
            PostAttachment attachment = new PostAttachment(post, file);
            attachment.setPosition(position++);
            attachments.save(attachment);
        }
    }

    private Post get(UUID postId) {
        return posts.findById(postId).filter(post -> post.getDeletedAt() == null).orElseThrow(PostService::notFound);
    }

    private Post getVisible(UUID postId) {
        Post post = get(postId);
        if (post.getHiddenAt() != null) throw notFound();
        return post;
    }

    private static NotFoundException notFound() {
        return new NotFoundException("Publicación no encontrada");
    }

    private void apply(Post post, PostRequest request) {
        if (post.getType() == PostType.PROPOSAL && (request.title() == null || request.title().isBlank())) {
            throw new BadRequestException("Las propuestas necesitan un título");
        }
        post.setTitle(request.title() == null || request.title().isBlank() ? null : request.title().trim());
        post.setBody(request.body());
        post.setPlace(request.placeId() == null ? null : places.getReferenceById(request.placeId()));
    }

    private PostResponse toResponse(Post post, UUID viewerId) {
        UUID postId = post.getId();
        List<FileResponse> files = attachments.findByPostIdOrderByPosition(postId).stream()
                .map(attachment -> FileResponse.from(attachment.getFile()))
                .toList();
        PostStats stats = new PostStats(
                likes.countByPostId(postId),
                supports.countByPostId(postId),
                reposts.countByPostId(postId),
                comments.countByPostIdAndHiddenAtIsNullAndDeletedAtIsNull(postId),
                viewerId != null && likes.existsById(new PostLikeId(postId, viewerId)),
                viewerId != null && supports.existsById(new PostSupportId(postId, viewerId)),
                viewerId != null && reposts.existsById(new RepostId(postId, viewerId))
        );
        List<StatusChangeResponse> history = post.getType() == PostType.ISSUE
                ? statusChanges.findByPostIdOrderByChangedAt(postId).stream().map(StatusChangeResponse::from).toList()
                : List.of();
        return PostResponse.from(post, files, stats, history);
    }
}
