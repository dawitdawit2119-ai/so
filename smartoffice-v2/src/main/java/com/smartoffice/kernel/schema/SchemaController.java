package com.smartoffice.kernel.schema;

import com.smartoffice.kernel.context.RequestContextHolder;
import com.smartoffice.kernel.error.NotFoundException;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v2/schemas")
public class SchemaController {

    private final SchemaRegistry schemaRegistry;

    public SchemaController(SchemaRegistry schemaRegistry) {
        this.schemaRegistry = schemaRegistry;
    }

    @PostMapping
    public DynamicEntitySchema register(@RequestBody DynamicEntitySchema schema) {
        schema.setTenantId(RequestContextHolder.required().tenantId());
        return schemaRegistry.register(schema);
    }

    @GetMapping
    public List<DynamicEntitySchema> list() {
        return schemaRegistry.findAll(RequestContextHolder.required().tenantId());
    }

    @GetMapping("/{entityName}")
    public DynamicEntitySchema get(@PathVariable String entityName) {
        return schemaRegistry.find(RequestContextHolder.required().tenantId(), entityName)
                .orElseThrow(() -> NotFoundException.of("schema", entityName));
    }

    @DeleteMapping("/{entityName}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable String entityName) {
        schemaRegistry.delete(RequestContextHolder.required().tenantId(), entityName);
    }
}
