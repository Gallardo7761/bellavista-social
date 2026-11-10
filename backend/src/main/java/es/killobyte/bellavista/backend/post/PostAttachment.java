package es.killobyte.bellavista.backend.post;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import es.killobyte.bellavista.backend.file.StoredFile;

@Entity
@Table(name = "post_attachments", schema = "bellavista")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class PostAttachment {

    @EmbeddedId
    private PostAttachmentId id;

    @MapsId("postId")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "post_id")
    private Post post;

    @MapsId("fileId")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "file_id")
    private StoredFile file;

    @Setter
    @Column(name = "position", nullable = false)
    private short position = 0;

    public PostAttachment(Post post, StoredFile file) {
        this.id = new PostAttachmentId(post.getId(), file.getId());
        this.post = post;
        this.file = file;
    }
}
