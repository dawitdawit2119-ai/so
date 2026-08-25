package com.seradesk.identity.adapter.persistence;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface SessionJpaRepository extends JpaRepository<SessionEntity, String> {

    Optional<SessionEntity> findByTenantIdAndId(String tenantId, String id);

    Optional<SessionEntity> findByTokenHash(String tokenHash);

    List<SessionEntity> findByTenantIdAndEmployeeIdAndStatus(String tenantId, String employeeId, String status);

    @Modifying
    @Query(value = """
            UPDATE identity.sessions SET status = 'REVOKED', updated_at = now()
            WHERE tenant_id = :tenantId AND employee_id IN (:employeeIds) AND status = 'ACTIVE'
            """, nativeQuery = true)
    void revokeAllForEmployees(@Param("tenantId") String tenantId,
                               @Param("employeeIds") Collection<String> employeeIds);
}
