package com.seradesk.letters.domain;

import com.seradesk.core.error.InvalidRequestException;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.UUID;

/**
 * A collaborator comment on a letter — the discussion that happens around a
 * letter while it moves through review. Comments are position-attributed like
 * every other action, and only the author may edit their own comment.
 */
public class LetterComment {

    private final String id;
    private final String tenantId;
    private final String letterId;
    private final String authorActorId;
    private final String authorPositionId;
    private String comment;
    private final Instant createdAt;
    private final String createdAtEthiopian;
    private Instant updatedAt;

    public static LetterComment write(String tenantId, String letterId, String authorActorId,
                                      String authorPositionId, String comment) {
        requireText(comment);
        Instant now = Instant.now();
        return new LetterComment(UUID.randomUUID().toString(), tenantId, letterId, authorActorId,
                authorPositionId, comment.trim(),
                now, EthiopianDate.of(LocalDate.now(ZoneId.of("Africa/Addis_Ababa"))).format(), now);
    }

    public LetterComment(String id, String tenantId, String letterId, String authorActorId,
                         String authorPositionId, String comment, Instant createdAt,
                         String createdAtEthiopian, Instant updatedAt) {
        this.id = id;
        this.tenantId = tenantId;
        this.letterId = letterId;
        this.authorActorId = authorActorId;
        this.authorPositionId = authorPositionId;
        this.comment = comment;
        this.createdAt = createdAt;
        this.createdAtEthiopian = createdAtEthiopian;
        this.updatedAt = updatedAt;
    }

    public void edit(String requestedByActorId, String newComment) {
        if (!authorActorId.equals(requestedByActorId)) {
            throw new InvalidRequestException("comment_not_yours",
                    "Only the author can edit a comment");
        }
        requireText(newComment);
        this.comment = newComment.trim();
        this.updatedAt = Instant.now();
    }

    private static void requireText(String comment) {
        if (comment == null || comment.isBlank()) {
            throw new InvalidRequestException("comment_required", "A comment text is required");
        }
        if (comment.length() > 65535) {
            throw new InvalidRequestException("comment_too_long",
                    "A comment cannot exceed 65535 characters");
        }
    }

    public String id() {
        return id;
    }

    public String tenantId() {
        return tenantId;
    }

    public String letterId() {
        return letterId;
    }

    public String authorActorId() {
        return authorActorId;
    }

    public String authorPositionId() {
        return authorPositionId;
    }

    public String comment() {
        return comment;
    }

    public Instant createdAt() {
        return createdAt;
    }

    public String createdAtEthiopian() {
        return createdAtEthiopian;
    }

    public Instant updatedAt() {
        return updatedAt;
    }
}
