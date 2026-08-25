package com.smartoffice.kernel.schema;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v2/schemas")
public class SchemaController {

    private final SchemaRegistry schemaRegistry;

    public SchemaController(SchemaRegistry schemaRegistry) {
        this.schemaRegistry = schemaRegistry;
    }

    @PostMapping
    public ResponseEntity<?> registerSchema(
            @RequestBody DynamicEntitySchema schemaDto,
            @RequestHeader(value = "x-tenant-id", defaultValue = "tenant-default") String tenantId) {

        schemaDto.setTenantId(tenantId);
        schemaRegistry.registerSchema(schemaDto);

        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Dynamic entity schema for '" + schemaDto.getEntityName() + "' registered under tenant '" + tenantId + "' without DB migrations!",
                "schema", schemaDto
        ));
    }
}
