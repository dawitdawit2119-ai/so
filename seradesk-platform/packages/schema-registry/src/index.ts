import { z } from "zod";

export interface FieldDefinition {
  name: string;
  type: "string" | "number" | "boolean" | "date" | "enum" | "json";
  required?: boolean;
  options?: string[]; // for enum type
  defaultValue?: any;
}

export interface DynamicEntitySchema {
  tenantId: string;
  entityName: string; // e.g. 'Record', 'Booking', 'UnitConfig'
  fields: FieldDefinition[];
}

export class SchemaRegistry {
  private static instance: SchemaRegistry;
  private schemas: Map<string, DynamicEntitySchema> = new Map();

  private constructor() {}

  public static getInstance(): SchemaRegistry {
    if (!SchemaRegistry.instance) {
      SchemaRegistry.instance = new SchemaRegistry();
    }
    return SchemaRegistry.instance;
  }

  private getStorageKey(tenantId: string, entityName: string): string {
    return `${tenantId}:${entityName}`;
  }

  /**
   * Register a new dynamic entity schema dynamically at runtime
   */
  public registerSchema(schema: DynamicEntitySchema): void {
    const key = this.getStorageKey(schema.tenantId, schema.entityName);
    this.schemas.set(key, schema);
  }

  /**
   * Validate dynamic entity attributes against tenant-registered schema
   */
  public validate(tenantId: string, entityName: string, attributes: Record<string, any>): { valid: boolean; data?: any; errors?: any } {
    const key = this.getStorageKey(tenantId, entityName);
    const schemaDef = this.schemas.get(key);

    if (!schemaDef) {
      // If no dynamic schema defined, fallback to raw attributes
      return { valid: true, data: attributes };
    }

    const zodShape: Record<string, z.ZodTypeAny> = {};

    for (const field of schemaDef.fields) {
      let fieldSchema: z.ZodTypeAny;

      switch (field.type) {
        case "string":
          fieldSchema = z.string();
          break;
        case "number":
          fieldSchema = z.number();
          break;
        case "boolean":
          fieldSchema = z.boolean();
          break;
        case "date":
          fieldSchema = z.string().datetime().or(z.date());
          break;
        case "enum":
          fieldSchema = field.options && field.options.length > 0 
            ? z.enum(field.options as [string, ...string[]]) 
            : z.string();
          break;
        default:
          fieldSchema = z.any();
      }

      if (!field.required) {
        fieldSchema = fieldSchema.optional();
      }

      zodShape[field.name] = fieldSchema;
    }

    const schema = z.object(zodShape);
    const result = schema.safeParse(attributes);

    if (result.success) {
      return { valid: true, data: result.data };
    } else {
      return { valid: false, errors: result.error.format() };
    }
  }
}
