package com.seradesk.kernel.schema;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class FieldDefinition {
    private String name;
    private String type; // string, number, boolean, date, enum
    private boolean required;
    private List<String> options;
    private Object defaultValue;
}
