import { Inject } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import {
	DataSource,
	EntitySubscriberInterface,
	EventSubscriber,
	InsertEvent,
	RemoveEvent,
	UpdateEvent,
} from "typeorm";
import { ChangeEventDTO, CreateEventDTO } from "../mezgeb.dto";
import {
	AuditDatasource,
	ClientLoggerInterceptorKey,
	RecordDeletion,
	RecordInsertion,
	RecordUpdate,
} from "../mezgeb.enum";
import { AuditLogCommand } from "../listener/entities/audit-log-command.entity";
import { AuditLog } from "../listener/entities/audit-log.entity";
import { RequestContextService } from "./request-context.service";

@EventSubscriber()
export class ClientSubscriber implements EntitySubscriberInterface {
	constructor(
		@Inject(AuditDatasource)
		private readonly dataSource: DataSource,
		@Inject(ClientLoggerInterceptorKey)
		private readonly rmsRMQClient: ClientProxy,
		private readonly requestContext: RequestContextService,
	) {
		this.dataSource.subscribers.push(this);
	}

	afterInsert(event: InsertEvent<any>): Promise<any> | void {
		if (event.entity instanceof AuditLog) return;
		if (event.entity instanceof AuditLogCommand) return;

		const user = this.requestContext.get("user");
		const requestId = this.requestContext.get("requestId");
		const payload: CreateEventDTO = {
			user,
			entityName: event.metadata.tableName,
			entityId: event.entity.id,
			entity: event.entity,
			requestId,
			query: "INSERT",
			createdAt: new Date(),
		};
		this.rmsRMQClient.emit(RecordInsertion, payload);
	}

	afterUpdate(event: UpdateEvent<any>): Promise<any> | void {
		if (!event.databaseEntity || !event.entity) return;

		const user = this.requestContext.get("user");
		const requestId = this.requestContext.get("requestId");
		const payload: ChangeEventDTO = {
			user,
			entityName: event.metadata.tableName,
			entityId: (event.entity as any)?.id ?? (event.databaseEntity as any)?.id,
			requestId,
			createdAt: new Date(),
			before: event.databaseEntity,
			after: event.entity,
		};

		this.rmsRMQClient.emit(RecordUpdate, payload);
	}

	afterRemove(event: RemoveEvent<any>): Promise<any> | void {
		const before = event.databaseEntity ?? event.entity;
		if (!before) return;

		const user = this.requestContext.get("user");
		const requestId = this.requestContext.get("requestId");
		const payload: ChangeEventDTO = {
			user,
			entityName: event.metadata.tableName,
			entityId: (before as any)?.id,
			requestId,
			createdAt: new Date(),
			before,
			after: null,
		};

		this.rmsRMQClient.emit(RecordDeletion, payload);
	}

	afterSoftRemove(event: RemoveEvent<any>): Promise<any> | void {
		const before = event.databaseEntity;
		if (!before) return;

		const user = this.requestContext.get("user");
		const requestId = this.requestContext.get("requestId");
		const payload: ChangeEventDTO = {
			user,
			entityName: event.metadata.tableName,
			entityId: (before as any)?.id,
			requestId,
			createdAt: new Date(),
			before,
			after: event.entity,
		};

		this.rmsRMQClient.emit(RecordUpdate, payload);
	}

	afterRecover(event: RemoveEvent<any>): Promise<any> | void {
		const before = event.databaseEntity;
		if (!before) return;

		const user = this.requestContext.get("user");
		const requestId = this.requestContext.get("requestId");
		const payload: ChangeEventDTO = {
			user,
			entityName: event.metadata.tableName,
			entityId: (before as any)?.id,
			requestId,
			createdAt: new Date(),
			before,
			after: event.entity,
		};

		this.rmsRMQClient.emit(RecordUpdate, payload);
	}
}
