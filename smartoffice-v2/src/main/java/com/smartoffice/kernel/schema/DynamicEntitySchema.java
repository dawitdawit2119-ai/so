package com.smartoffice.kernel.schema;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DynamicEntitySchema {
    private String tenantId;
    private String entityName;
    private List<FieldDefinition> fields;
}
