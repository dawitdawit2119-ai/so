package com.smartoffice.complaint.application;

import com.smartoffice.complaint.application.port.ComplaintRepositoryPort;
import com.smartoffice.complaint.domain.Complaint;
import com.smartoffice.iam.AccessControlApi;
import com.smartoffice.kernel.context.RequestContext;
import com.smartoffice.kernel.context.RequestContextHolder;
import com.smartoffice.kernel.error.NotFoundException;
import com.smartoffice.kernel.outbox.TransactionalOutboxPublisher;
import com.smartoffice.kernel.schema.SchemaRegistry;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.util.List;
import java.util.Map;

@Service
public class ComplaintService {

    public static final String SCHEMA_ENTITY = "complaint";
    public static final String PERMISSION_HANDLE = "complaints.handle";

    private static final SecureRandom RANDOM = new SecureRandom();

    private final ComplaintRepositoryPort complaints;
    private final SchemaRegistry schemaRegistry;
    private final AccessControlApi accessControl;
    private final TransactionalOutboxPublisher outbox;

    public ComplaintService(ComplaintRepositoryPort complaints, SchemaRegistry schemaRegistry,
                            AccessControlApi accessControl, TransactionalOutboxPublisher outbox) {
        this.complaints = complaints;
        this.schemaRegistry = schemaRegistry;
        this.accessControl = accessControl;
        this.outbox = outbox;
    }

    public record ComplaintEvents() {
        public static final String SUBMITTED = "complaint.submitted";
        public static final String RESOLVED = "complaint.resolved";
    }

    /** PUBLIC: anyone can lodge a complaint; the response carries the tracking code. */
    @Transactional
    public Complaint submit(String subject, String description, String departmentId,
                            Map<String, Object> attributes) {
        String tenantId = RequestContextHolder.required().tenantId();
        Map<String, Object> validated = schemaRegistry.validated(tenantId, SCHEMA_ENTITY, attributes);
        String trackingCode = uniqueTrackingCode(tenantId);
        Complaint complaint = complaints.save(Complaint.submit(
                tenantId, trackingCode, subject, description, departmentId, validated));
        outbox.stage(ComplaintEvents.SUBMITTED, "Complaint", complaint.id(),
                Map.of("complaintId", complaint.id(), "trackingCode", trackingCode,
                        "departmentId", departmentId == null ? "" : departmentId));
        return complaint;
    }

    /** PUBLIC: anonymous status lookup by tracking code — no complainant data beyond status. */
    @Transactional(readOnly = true)
    public Complaint track(String trackingCode) {
        String tenantId = RequestContextHolder.required().tenantId();
        return complaints.findByTrackingCode(tenantId, trackingCode.trim().toUpperCase())
                .orElseThrow(() -> new NotFoundException("complaint_not_found",
                        "No complaint found for tracking code " + trackingCode));
    }

    @Transactional(readOnly = true)
    public List<Complaint> listByDepartment(String departmentId) {
        requireHandler();
        return complaints.findByDepartment(RequestContextHolder.required().tenantId(), departmentId);
    }

    @Transactional(readOnly = true)
    public List<Complaint> listByStatus(String status) {
        requireHandler();
        return complaints.findByStatus(RequestContextHolder.required().tenantId(), status);
    }

    @Transactional
    public Complaint startReview(String id) {
        requireHandler();
        Complaint complaint = load(id);
        complaint.startReview();
        return complaints.save(complaint);
    }

    @Transactional
    public Complaint resolve(String id, String resolution) {
        requireHandler();
        Complaint complaint = load(id);
        complaint.resolve(resolution);
        Complaint saved = complaints.save(complaint);
        outbox.stage(ComplaintEvents.RESOLVED, "Complaint", id,
                Map.of("complaintId", id, "trackingCode", complaint.trackingCode()));
        return saved;
    }

    @Transactional
    public Complaint dismiss(String id, String reason) {
        requireHandler();
        Complaint complaint = load(id);
        complaint.dismiss(reason);
        return complaints.save(complaint);
    }

    @Transactional
    public Complaint route(String id, String departmentId) {
        requireHandler();
        Complaint complaint = load(id);
        complaint.routeToDepartment(departmentId);
        return complaints.save(complaint);
    }

    private Complaint load(String id) {
        String tenantId = RequestContextHolder.required().tenantId();
        return complaints.findById(tenantId, id)
                .orElseThrow(() -> NotFoundException.of("complaint", id));
    }

    private void requireHandler() {
        RequestContext context = RequestContextHolder.required();
        accessControl.requirePermission(context.userId(), context.employeePositionId(), PERMISSION_HANDLE);
    }

    private String uniqueTrackingCode(String tenantId) {
        for (int attempt = 0; attempt < 10; attempt++) {
            String code = "CMP-%06d-ETH".formatted(RANDOM.nextInt(1_000_000));
            if (!complaints.existsByTrackingCode(tenantId, code)) {
                return code;
            }
        }
        throw new IllegalStateException("Could not allocate a unique complaint tracking code");
    }
}
