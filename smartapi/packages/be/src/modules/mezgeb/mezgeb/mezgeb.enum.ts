export enum EAuditLogRequestMethod {
	GET = "GET",
	POST = "POST",
	PUT = "PUT",
	DELETE = "DELETE",
	PATCH = "PATCH",
	EVENT = "EVENT",
}

export const AuditDatasource = "AUDIT_DATASOURCE";
export const ClientLoggerInterceptorKey = "AUDIT_LOGGER_RMQ_CLIENT";
export const AuditLoggerRMQQueue = "audit";
export const AuditLoggerRMQTopic = "audit-log-topic";
export const AuditDeadLetterExchange = "dead_letter_exchange";
export const DeadAuditRoutingKey = "audit.dead";

export const RegisterRequestAudit = "register-request-audit";
export const CommitRequestAudit = "commit-request-audit";
export const RollbackRequestAudit = "rollback-request-audit";
export const RecordInsertion = "record-insertion";
export const RecordUpdate = "record-update";
export const RecordDeletion = "record-delete";
export const CreateActivityAudit = "create-activity-audit";

export const ActivityAuditKey = "activityAudit";
export const ActivityAuditTableName =
	process.env.ACTIVITY_AUDIT_TABLE ?? "activity_audits";

export const AuditTableName = process.env.AUDIT_LOG_TABLE ?? "audit_logs";
export const AuditCommandTableName =
	process.env.AUDIT_COMMAND_TABLE ?? "audit_log_commands";
export const AuditTableSchema = process.env.AUDIT_LOC_SCHEMA ?? "audit";
export const AuditDatabaseName = process.env.AUDIT_DATABASE_NAME ?? "audit_db";
