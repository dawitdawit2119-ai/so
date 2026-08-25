package com.smartoffice.kernel.schema;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.IdClass;
import jakarta.persistence.Table;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.io.Serializable;
import java.time.Instant;
import java.util.Objects;

/**
 * Persisted per-tenant dynamic entity schema. The field definitions are stored
 * as JSON so tenants can add/remove fields at runtime — no DDL migration ever.
 */
@Entity
@Table(name = "entity_schemas", schema = "kernel")
@IdClass(EntitySchemaEntity.Key.class)
public class EntitySchemaEntity {

    @Id
    @Column(name = "tenant_id", length = 64)
    private String tenantId;

    @Id
    @Column(name = "entity_name", length = 128)
    private String entityName;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "fields", nullable = false, columnDefinition = "jsonb")
    private String fieldsJson;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected EntitySchemaEntity() {
        // JPA
    }

    public EntitySchemaEntity(String tenantId, String entityName, String fieldsJson) {
        this.tenantId = tenantId;
        this.entityName = entityName;
        this.fieldsJson = fieldsJson;
        this.updatedAt = Instant.now();
    }

    public void updateFields(String fieldsJson) {
        this.fieldsJson = fieldsJson;
        this.updatedAt = Instant.now();
    }

    public String getTenantId() {
        return tenantId;
    }

    public String getEntityName() {
        return entityName;
    }

    public String getFieldsJson() {
        return fieldsJson;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }

    public static class Key implements Serializable {
        private String tenantId;
        private String entityName;

        public Key() {
        }

        public Key(String tenantId, String entityName) {
            this.tenantId = tenantId;
            this.entityName = entityName;
        }

        @Override
        public boolean equals(Object o) {
            if (this == o) {
                return true;
            }
            if (!(o instanceof Key key)) {
                return false;
            }
            return Objects.equals(tenantId, key.tenantId) && Objects.equals(entityName, key.entityName);
        }

        @Override
        public int hashCode() {
            return Objects.hash(tenantId, entityName);
        }
    }
}
