package com.seradesk.helpdesk.domain;

import com.seradesk.core.error.ConflictException;
import com.seradesk.core.error.InvalidRequestException;

import java.time.Duration;
import java.time.Instant;
import java.util.UUID;

/**
 * A support ticket with a 24-hour SLA clock. Priorities and statuses are open
 * string codes; OPEN → IN_PROGRESS → RESOLVED → CLOSED is what the engine
 * enforces.
 */
public class Ticket {

    public static final String STATUS_OPEN = "OPEN";
    public static final String STATUS_IN_PROGRESS = "IN_PROGRESS";
    public static final String STATUS_RESOLVED = "RESOLVED";
    public static final String STATUS_CLOSED = "CLOSED";

    public static final String PRIORITY_NORMAL = "NORMAL";

    private static final Duration SLA = Duration.ofHours(24);

    private final String id;
    private final String tenantId;
    private final String requesterActorId;
    private String assigneePositionId;
    private final String subject;
    private final String description;
    private String priority;
    private String status;
    private final Instant slaDueAt;
    private String resolution;
    private final Instant createdAt;
    private Instant updatedAt;

    public static Ticket open(String tenantId, String requesterActorId, String subject,
                              String description, String priority) {
        if (subject == null || subject.isBlank()) {
            throw new InvalidRequestException("subject_required", "A ticket subject is required");
        }
        if (description == null || description.isBlank()) {
            throw new InvalidRequestException("description_required", "A ticket description is required");
        }
        Instant now = Instant.now();
        return new Ticket(UUID.randomUUID().toString(), tenantId, requesterActorId, null, subject,
                description, priority == null || priority.isBlank() ? PRIORITY_NORMAL : priority,
                STATUS_OPEN, now.plus(SLA), null, now, now);
    }

    public Ticket(String id, String tenantId, String requesterActorId, String assigneePositionId,
                  String subject, String description, String priority, String status, Instant slaDueAt,
                  String resolution, Instant createdAt, Instant updatedAt) {
        this.id = id;
        this.tenantId = tenantId;
        this.requesterActorId = requesterActorId;
        this.assigneePositionId = assigneePositionId;
        this.subject = subject;
        this.description = description;
        this.priority = priority;
        this.status = status;
        this.slaDueAt = slaDueAt;
        this.resolution = resolution;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public void assign(String positionId) {
        requireOpenState();
        this.assigneePositionId = positionId;
        touch();
    }

    public void start() {
        if (!STATUS_OPEN.equals(status)) {
            throw new ConflictException("ticket_not_open",
                    "Only an open ticket can be started (current status: " + status + ")");
        }
        this.status = STATUS_IN_PROGRESS;
        touch();
    }

    public void resolve(String resolutionNote) {
        if (resolutionNote == null || resolutionNote.isBlank()) {
            throw new InvalidRequestException("resolution_required",
                    "Resolving a ticket requires a resolution note");
        }
        requireOpenState();
        this.status = STATUS_RESOLVED;
        this.resolution = resolutionNote;
        touch();
    }

    public void close() {
        if (STATUS_CLOSED.equals(status)) {
            throw new ConflictException("ticket_already_closed", "Ticket is already closed");
        }
        this.status = STATUS_CLOSED;
        touch();
    }

    public boolean isOverdue(Instant now) {
        return (STATUS_OPEN.equals(status) || STATUS_IN_PROGRESS.equals(status))
                && now.isAfter(slaDueAt);
    }

    private void requireOpenState() {
        if (STATUS_RESOLVED.equals(status) || STATUS_CLOSED.equals(status)) {
            throw new ConflictException("ticket_already_closed",
                    "Ticket is already " + status.toLowerCase());
        }
    }

    private void touch() {
        this.updatedAt = Instant.now();
    }

    public String id() {
        return id;
    }

    public String tenantId() {
        return tenantId;
    }

    public String requesterActorId() {
        return requesterActorId;
    }

    public String assigneePositionId() {
        return assigneePositionId;
    }

    public String subject() {
        return subject;
    }

    public String description() {
        return description;
    }

    public String priority() {
        return priority;
    }

    public String status() {
        return status;
    }

    public Instant slaDueAt() {
        return slaDueAt;
    }

    public String resolution() {
        return resolution;
    }

    public Instant createdAt() {
        return createdAt;
    }

    public Instant updatedAt() {
        return updatedAt;
    }
}
