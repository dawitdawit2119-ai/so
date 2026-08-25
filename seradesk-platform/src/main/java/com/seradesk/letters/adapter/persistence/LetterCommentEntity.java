package com.seradesk.letters.adapter.persistence;

import com.seradesk.letters.domain.LetterComment;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;

@Entity
@Table(name = "letter_comments", schema = "letters")
public class LetterCommentEntity {

    @Id
    @Column(name = "id", length = 64)
    private String id;

    @Column(name = "tenant_id", nullable = false, length = 64)
    private String tenantId;

    @Column(name = "letter_id", nullable = false, length = 64)
    private String letterId;

    @Column(name = "author_actor_id", nullable = false, length = 64)
    private String authorActorId;

    @Column(name = "author_position_id", nullable = false, length = 64)
    private String authorPositionId;

    @Column(name = "comment", nullable = false, columnDefinition = "text")
    private String comment;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "created_at_ethiopian", length = 64)
    private String createdAtEthiopian;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected LetterCommentEntity() {
        // JPA
    }

    static LetterCommentEntity fromDomain(LetterComment comment) {
        LetterCommentEntity entity = new LetterCommentEntity();
        entity.id = comment.id();
        entity.tenantId = comment.tenantId();
        entity.letterId = comment.letterId();
        entity.authorActorId = comment.authorActorId();
        entity.authorPositionId = comment.authorPositionId();
        entity.comment = comment.comment();
        entity.createdAt = comment.createdAt();
        entity.createdAtEthiopian = comment.createdAtEthiopian();
        entity.updatedAt = comment.updatedAt();
        return entity;
    }

    LetterComment toDomain() {
        return new LetterComment(id, tenantId, letterId, authorActorId, authorPositionId,
                comment, createdAt, createdAtEthiopian, updatedAt);
    }
}
