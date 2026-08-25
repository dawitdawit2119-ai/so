import { EAuditLogRequestMethod } from "./mezgeb.enum";

// export class CreateAuditLogDto {
//   requestMethod!: EAuditLogRequestMethod;
//   id!: string;
//   application!: string;
//   module!: string;
//   requestBody!: any;
//   requestHeader!: any;
//   statusCode!: number;
//   ipAddress!: string;
//   executionTime!: number;
//   user!: any;
// }

// export class UpdateEventDTO {
//   entityId?: string;
//   entityName!: string;
//   user: any;
//   requestId!: string;
//   whereParams?: Record<string, any>;
//   setParams?: Record<string, any>;
//   createdAt!: Date;
// }

// export class CreateEventDTO {
//   entity: any;
//   entityId?: string;
//   entityName!: string;
//   user: any;
//   requestId!: string;
//   createdAt!: Date;
//   query?: string;
//   parameters?: any[];
// }

// export class EmitQueryDTO {
//   createdAt!: Date;
//   query!: string;
//   parameters?: any[];
//   requestId!: string;
//   user?: any;
// }
export class CreateAuditLogDto {
	requestMethod!: EAuditLogRequestMethod;
	id?: string;
	application!: string;
	module!: string;
	requestBody!: any;
	requestHeader!: any;
	statusCode!: number;
	ipAddress!: string;
	executionTime?: number;
	user!: any;
}

export class UpdateEventDTO {
	entityId?: string;
	entityName!: string;
	user: any;
	requestId!: string;
	whereParams?: Record<string, any>;
	setParams!: Record<string, any>;
	createdAt!: Date;
}

export class CreateEventDTO {
	entity: any;
	entityId?: string;
	entityName!: string;
	user: any;
	requestId!: string;
	createdAt?: Date;
	query?: string;
	parameters?: any[];
}

export class ChangeEventDTO {
	entityName!: string;
	entityId?: string;
	user: any;
	requestId!: string;
	createdAt?: Date;
	before?: any;
	after?: any;
}

export class EmitQueryDTO {
	createdAt!: Date;
	query!: string;
	parameters!: any[];
	requestId!: string;
	user?: any;
}

export class AuditChildDto {
	entity: any;
	entityId!: string;
	entityName!: string;
	auditLogId!: string;
	queryMethod!: "INSERT_CHILD" | "DELETE_CHILD";
	payload?: {
		name?: string;
		description?: string;
		id: string;
	};
}

export class ApproveTransactionPayload {
	requestId!: string;
	executionTime!: number;
	statusCode!: number;
	remark?: string;
}

export class CreateActivityAuditDto {
	eventTimestamp!: Date;
	eventType!: string;
	objectType!: string;
	objectId?: string;
	outcome!: "Success" | "Failure";
	remark?: string;
	application!: string;
	module!: string;
	requestId?: string;
	userId?: string;
	organizationId?: string;
	tenantId?: string;
	user?: Record<string, any>;
	payload?: Record<string, any>;
}
