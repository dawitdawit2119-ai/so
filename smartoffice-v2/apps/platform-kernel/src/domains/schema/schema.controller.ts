import { Controller, Post, Body, Headers } from '@nestjs/common';
import { SchemaRegistry, DynamicEntitySchema } from '@smartoffice/schema-registry';

@Controller('api/v2/schemas')
export class SchemaController {
  private schemaRegistry = SchemaRegistry.getInstance();

  @Post()
  registerDynamicSchema(
    @Body() schemaDto: Omit<DynamicEntitySchema, 'tenantId'>,
    @Headers('x-tenant-id') tenantId: string = 'tenant-default'
  ) {
    const fullSchema: DynamicEntitySchema = {
      ...schemaDto,
      tenantId,
    };

    this.schemaRegistry.registerSchema(fullSchema);

    return {
      success: true,
      message: `Dynamic schema registered for entity '${schemaDto.entityName}' under tenant '${tenantId}' without database migrations!`,
      schema: fullSchema,
    };
  }
}
