package com.seradesk.identity.adapter.persistence;

import com.seradesk.identity.domain.Employee;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.Instant;
import java.util.Map;

@Entity
@Table(name = "employees", schema = "identity")
public class EmployeeEntity {

    @Id
    @Column(name = "id", length = 64)
    private String id;

    @Column(name = "tenant_id", nullable = false, length = 64)
    private String tenantId;

    @Column(name = "display_name", nullable = false)
    private String displayName;

    @Column(name = "is_active", nullable = false)
    private boolean active;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "attributes", nullable = false, columnDefinition = "jsonb")
    private Map<String, Object> attributes;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected EmployeeEntity() {
        // JPA
    }

    static EmployeeEntity fromDomain(Employee employee) {
        EmployeeEntity entity = new EmployeeEntity();
        entity.id = employee.id();
        entity.tenantId = employee.tenantId();
        entity.displayName = employee.displayName();
        entity.active = employee.active();
        entity.attributes = employee.attributes();
        entity.createdAt = employee.createdAt();
        entity.updatedAt = employee.updatedAt();
        return entity;
    }

    Employee toDomain() {
        return new Employee(id, tenantId, displayName, active, attributes, createdAt, updatedAt);
    }
}
