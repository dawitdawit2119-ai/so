package com.smartoffice.kernel.schema;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface EntitySchemaRepository extends JpaRepository<EntitySchemaEntity, EntitySchemaEntity.Key> {

    List<EntitySchemaEntity> findByTenantId(String tenantId);
}
