package com.smartoffice.kernel.schema;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.smartoffice.kernel.error.InvalidRequestException;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Zero-migration dynamic schema engine (the platform's Open/Closed extension
 * point for data): tenants declare per-entity field definitions at runtime,
 * stored as JSON — aggregates carry the values in an {@code attributes} JSONB
 * column, so fields are added and removed without DDL migrations or releases.
 *
 * An entity with no registered schema accepts any attributes by design: no
 * schema means "unconstrained", not "closed".
 */
@Component
public class SchemaRegistry {

    private final EntitySchemaRepository repository;
    private final ObjectMapper objectMapper;
    private final Map<String, DynamicEntitySchema> cache = new ConcurrentHashMap<>();

    public SchemaRegistry(EntitySchemaRepository repository, ObjectMapper objectMapper) {
        this.repository = repository;
        this.objectMapper = objectMapper;
    }

    @Transactional
    public DynamicEntitySchema register(DynamicEntitySchema schema) {
        if (schema.getEntityName() == null || schema.getEntityName().isBlank()) {
            throw new InvalidRequestException("entity_name_required", "Schema entityName is required");
        }
        if (schema.getFields() == null) {
            throw new InvalidRequestException("fields_required", "Schema fields list is required (may be empty)");
        }
        String fieldsJson;
        try {
            fieldsJson = objectMapper.writeValueAsString(schema.getFields());
        } catch (JsonProcessingException e) {
            throw new InvalidRequestException("fields_not_serializable", "Schema fields are not serializable");
        }
        EntitySchemaEntity entity = repository
                .findById(new EntitySchemaEntity.Key(schema.getTenantId(), schema.getEntityName()))
                .orElse(null);
        if (entity == null) {
            entity = new EntitySchemaEntity(schema.getTenantId(), schema.getEntityName(), fieldsJson);
        } else {
            entity.updateFields(fieldsJson);
        }
        repository.save(entity);
        cache.put(cacheKey(schema.getTenantId(), schema.getEntityName()), schema);
        return schema;
    }

    @Transactional(readOnly = true)
    public Optional<DynamicEntitySchema> find(String tenantId, String entityName) {
        DynamicEntitySchema cached = cache.get(cacheKey(tenantId, entityName));
        if (cached != null) {
            return Optional.of(cached);
        }
        return repository.findById(new EntitySchemaEntity.Key(tenantId, entityName))
                .map(this::toSchema)
                .map(schema -> {
                    cache.put(cacheKey(tenantId, entityName), schema);
                    return schema;
                });
    }

    @Transactional(readOnly = true)
    public List<DynamicEntitySchema> findAll(String tenantId) {
        return repository.findByTenantId(tenantId).stream().map(this::toSchema).toList();
    }

    @Transactional
    public void delete(String tenantId, String entityName) {
        repository.deleteById(new EntitySchemaEntity.Key(tenantId, entityName));
        cache.remove(cacheKey(tenantId, entityName));
    }

    /**
     * Validates and normalizes an attributes map against the tenant's schema:
     * fills declared defaults, enforces required/type/options rules. Throws
     * {@link InvalidRequestException} with a stable code on violation.
     */
    @Transactional(readOnly = true)
    public Map<String, Object> validated(String tenantId, String entityName, Map<String, Object> attributes) {
        Map<String, Object> result = attributes == null ? new LinkedHashMap<>() : new LinkedHashMap<>(attributes);
        DynamicEntitySchema schema = find(tenantId, entityName).orElse(null);
        if (schema == null) {
            return result;
        }
        for (FieldDefinition field : schema.getFields()) {
            Object value = result.get(field.getName());
            if (value == null && field.getDefaultValue() != null) {
                value = field.getDefaultValue();
                result.put(field.getName(), value);
            }
            if (field.isRequired() && value == null) {
                throw new InvalidRequestException("dynamic_field_required",
                        "Required field '" + field.getName() + "' is missing for entity '" + entityName + "'");
            }
            if (value != null) {
                checkType(entityName, field, value);
            }
        }
        return result;
    }

    private void checkType(String entityName, FieldDefinition field, Object value) {
        String type = field.getType() == null ? "string" : field.getType();
        boolean ok = switch (type) {
            case "string", "date" -> value instanceof String;
            case "number" -> value instanceof Number;
            case "boolean" -> value instanceof Boolean;
            case "enum" -> field.getOptions() != null && field.getOptions().contains(String.valueOf(value));
            default -> true; // forward-compatible: unknown declared types are not enforced
        };
        if (!ok) {
            throw new InvalidRequestException("dynamic_field_invalid",
                    "Field '" + field.getName() + "' of entity '" + entityName + "' must be of type '" + type + "'");
        }
    }

    private DynamicEntitySchema toSchema(EntitySchemaEntity entity) {
        try {
            List<FieldDefinition> fields = objectMapper.readValue(entity.getFieldsJson(), new TypeReference<>() {
            });
            return new DynamicEntitySchema(entity.getTenantId(), entity.getEntityName(), fields);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Stored schema for " + entity.getTenantId() + ":"
                    + entity.getEntityName() + " is corrupt", e);
        }
    }

    private static String cacheKey(String tenantId, String entityName) {
        return tenantId + ":" + entityName;
    }
}
