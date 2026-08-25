package com.seradesk.identity.adapter.persistence;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface EmployeeJpaRepository extends JpaRepository<EmployeeEntity, String> {

    Optional<EmployeeEntity> findByTenantIdAndId(String tenantId, String id);

    List<EmployeeEntity> findByTenantIdOrderByDisplayName(String tenantId);

    /** JSONB attribute lookup — dynamic fields stay queryable without dedicated columns. */
    @Query(value = """
            SELECT EXISTS (
                SELECT 1 FROM identity.employees
                WHERE tenant_id = :tenantId AND attributes ->> :attributeName = :value
            )
            """, nativeQuery = true)
    boolean existsByAttribute(@Param("tenantId") String tenantId,
                              @Param("attributeName") String attributeName,
                              @Param("value") String value);
}
