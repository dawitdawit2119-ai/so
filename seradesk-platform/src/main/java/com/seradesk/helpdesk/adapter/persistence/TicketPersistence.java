package com.seradesk.helpdesk.adapter.persistence;

import com.seradesk.helpdesk.application.port.TicketRepositoryPort;
import com.seradesk.helpdesk.domain.Ticket;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

@Entity
@Table(name = "tickets", schema = "helpdesk")
class TicketEntity {
    @Id
    @Column(name = "id", length = 64)
    String id;
    @Column(name = "tenant_id", nullable = false, length = 64)
    String tenantId;
    @Column(name = "requester_actor_id", nullable = false, length = 64)
    String requesterActorId;
    @Column(name = "assignee_position_id", length = 64)
    String assigneePositionId;
    @Column(name = "subject", nullable = false)
    String subject;
    @Column(name = "description", nullable = false, columnDefinition = "text")
    String description;
    @Column(name = "priority", nullable = false, length = 32)
    String priority;
    @Column(name = "status", nullable = false, length = 32)
    String status;
    @Column(name = "sla_due_at", nullable = false)
    Instant slaDueAt;
    @Column(name = "resolution", columnDefinition = "text")
    String resolution;
    @Column(name = "created_at", nullable = false)
    Instant createdAt;
    @Column(name = "updated_at", nullable = false)
    Instant updatedAt;

    protected TicketEntity() {
    }

    static TicketEntity fromDomain(Ticket t) {
        TicketEntity e = new TicketEntity();
        e.id = t.id();
        e.tenantId = t.tenantId();
        e.requesterActorId = t.requesterActorId();
        e.assigneePositionId = t.assigneePositionId();
        e.subject = t.subject();
        e.description = t.description();
        e.priority = t.priority();
        e.status = t.status();
        e.slaDueAt = t.slaDueAt();
        e.resolution = t.resolution();
        e.createdAt = t.createdAt();
        e.updatedAt = t.updatedAt();
        return e;
    }

    Ticket toDomain() {
        return new Ticket(id, tenantId, requesterActorId, assigneePositionId, subject, description,
                priority, status, slaDueAt, resolution, createdAt, updatedAt);
    }
}

interface TicketJpaRepository extends JpaRepository<TicketEntity, String> {
    Optional<TicketEntity> findByTenantIdAndId(String tenantId, String id);

    List<TicketEntity> findByTenantIdAndRequesterActorIdOrderByCreatedAtDesc(
            String tenantId, String requesterActorId);

    List<TicketEntity> findByTenantIdAndStatusOrderBySlaDueAt(String tenantId, String status);
}

@Component
class TicketRepositoryAdapter implements TicketRepositoryPort {
    private final TicketJpaRepository repository;

    TicketRepositoryAdapter(TicketJpaRepository repository) {
        this.repository = repository;
    }

    @Override
    public Ticket save(Ticket ticket) {
        return repository.save(TicketEntity.fromDomain(ticket)).toDomain();
    }

    @Override
    public Optional<Ticket> findById(String tenantId, String id) {
        return repository.findByTenantIdAndId(tenantId, id).map(TicketEntity::toDomain);
    }

    @Override
    public List<Ticket> findByRequester(String tenantId, String requesterActorId) {
        return repository.findByTenantIdAndRequesterActorIdOrderByCreatedAtDesc(tenantId, requesterActorId)
                .stream().map(TicketEntity::toDomain).toList();
    }

    @Override
    public List<Ticket> findByStatus(String tenantId, String status) {
        return repository.findByTenantIdAndStatusOrderBySlaDueAt(tenantId, status)
                .stream().map(TicketEntity::toDomain).toList();
    }
}
