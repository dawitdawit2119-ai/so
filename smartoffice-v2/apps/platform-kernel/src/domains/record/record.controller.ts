import { Controller, Post, Body, Headers, HttpException, HttpStatus } from '@nestjs/common';
import { SchemaRegistry } from '@smartoffice/schema-registry';
import { PluginRegistry } from '@smartoffice/plugin-system';
import { TransactionalOutboxPublisher } from '@smartoffice/event-outbox';
import { ABACEvaluator, SubjectContext, ResourceContext } from '@smartoffice/abac-engine';

export interface SubmitRecordDto {
  title: string;
  recipient: string;
  attributes: Record<string, any>;
}

@Controller('api/v2/records')
export class RecordController {
  private schemaRegistry = SchemaRegistry.getInstance();
  private pluginRegistry = PluginRegistry.getInstance();
  private outboxPublisher = new TransactionalOutboxPublisher();
  private abacEvaluator = ABACEvaluator.getInstance();

  @Post()
  async submitRecord(
    @Body() dto: SubmitRecordDto,
    @Headers('x-tenant-id') tenantId: string = 'tenant-default',
    @Headers('x-user-id') userId: string = 'user-123'
  ) {
    // 1. Dynamic Attribute Validation against Dynamic Schema Registry
    const schemaValidation = this.schemaRegistry.validate(tenantId, 'Record', dto.attributes);
    if (!schemaValidation.valid) {
      throw new HttpException(
        { message: 'Dynamic schema validation failed', errors: schemaValidation.errors },
        HttpStatus.BAD_REQUEST
      );
    }

    // 2. Dynamic Attribute-Based Access Control (ABAC) Check
    const subject: SubjectContext = {
      id: userId,
      tenantId,
      roles: ['USER'],
    };

    const resource: ResourceContext = {
      id: 'new-record',
      type: 'Record',
      tenantId,
      ownerId: userId,
    };

    const isAllowed = this.abacEvaluator.isAllowed(subject, 'WRITE', resource);
    if (!isAllowed) {
      throw new HttpException('ABAC Policy Denied access to record creation', HttpStatus.FORBIDDEN);
    }

    // 3. Save Core Domain Entity
    const record = {
      id: `REC-${Date.now()}`,
      title: dto.title,
      recipient: dto.recipient,
      tenantId,
      attributes: schemaValidation.data,
      createdAt: new Date().toISOString(),
    };

    // 4. Execute Dynamic Plugin SPI Hooks safely (Traps plugin exceptions)
    await this.pluginRegistry.executeHooks('ON_RECORD_CREATED', record, tenantId);

    // 5. Emit Async Domain Event via Transactional Outbox Pattern
    const outboxEvent = await this.outboxPublisher.stageEvent(
      'RecordCreatedEvent',
      record.id,
      tenantId,
      record
    );

    return {
      success: true,
      message: 'Record submitted successfully via Hyper-Dynamic Kernel',
      record,
      outboxEventId: outboxEvent.id,
    };
  }
}
