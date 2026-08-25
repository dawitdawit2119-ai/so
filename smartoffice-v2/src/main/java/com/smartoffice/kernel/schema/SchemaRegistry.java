package com.smartoffice.kernel.schema;

import org.springframework.stereotype.Component;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class SchemaRegistry {
    private final Map<String, DynamicEntitySchema> schemas = new ConcurrentHashMap<>();

    private String getStorageKey(String tenantId, String entityName) {
        return tenantId + ":" + entityName;
    }

    public void registerSchema(DynamicEntitySchema schema) {
        String key = getStorageKey(schema.getTenantId(), schema.getEntityName());
        schemas.put(key, schema);
    }

    public ValidationResult validate(String tenantId, String entityName, Map<String, Object> attributes) {
        String key = getStorageKey(tenantId, entityName);
        DynamicEntitySchema schemaDef = schemas.get(key);

        if (schemaDef == null) {
            // Fallback: If no schema defined for tenant, pass raw attributes
            return new ValidationResult(true, attributes, null);
        }

        if (attributes == null) {
            return new ValidationResult(false, null, "Attributes payload cannot be null");
        }

        // Validate required fields
        for (FieldDefinition field : schemaDef.getFields()) {
            if (field.isRequired() && !attributes.containsKey(field.getName())) {
                return new ValidationResult(false, null, "Missing required dynamic field: " + field.getName());
            }
        }

        return new ValidationResult(true, attributes, null);
    }

    public record ValidationResult(boolean isValid, Map<String, Object> data, String errorMsg) {}
}
