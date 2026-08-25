import { EAuditLogRequestMethod } from "./mezgeb.enum";

export type TAuditLog = {
	requestMethod: EAuditLogRequestMethod;
	application: string;
	module: string;
	requestBody: any;
	requestHeader: any;
	statusCode: number;
	ipAddress: string;
	executionTime: number;
	objectIds: string[];
	userId: any;
	userName: any;
	organizationId: any;
	organizationName: any;
};
