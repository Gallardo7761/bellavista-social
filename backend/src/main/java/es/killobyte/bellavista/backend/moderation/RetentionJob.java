package es.killobyte.bellavista.backend.moderation;

import lombok.RequiredArgsConstructor;
import es.killobyte.bellavista.backend.comment.CommentRepository;
import es.killobyte.bellavista.backend.common.RulesProperties;
import es.killobyte.bellavista.backend.event.EventRepository;
import es.killobyte.bellavista.backend.file.StoredFileService;
import es.killobyte.bellavista.backend.post.PostRepository;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

@Component
@RequiredArgsConstructor
public class RetentionJob {
    private final PostRepository posts;
    private final CommentRepository comments;
    private final EventRepository events;
    private final StoredFileService files;
    private final RulesProperties rules;

    @Transactional
    @Scheduled(cron = "0 0 4 * * *")
    public void purge() {
        Instant now = Instant.now();
        Instant before = now.minus(rules.keepDeleted());
        comments.detachRepliesOfDeletedBefore(before);
        comments.purgeDeletedBefore(before);
        posts.purgeDeletedBefore(before);
        events.purgeDeletedBefore(before);
        files.deleteUnusedBefore(now.minus(rules.keepUnusedFiles()));
    }
}
