package com.smartoffice.complaint.application.port;

import com.smartoffice.complaint.domain.Complaint;

import java.util.List;
import java.util.Optional;

public interface ComplaintRepositoryPort {

    Complaint save(Complaint complaint);

    Optional<Complaint> findById(String tenantId, String id);

    Optional<Complaint> findByTrackingCode(String tenantId, String trackingCode);

    boolean existsByTrackingCode(String tenantId, String trackingCode);

    List<Complaint> findByDepartment(String tenantId, String departmentId);

    List<Complaint> findByStatus(String tenantId, String status);
}
