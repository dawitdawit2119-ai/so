import type { DataSource } from "typeorm";

export interface MezgebModuleOptions {
	auditLogTable?: string;
	auditCommandTable?: string;
	auditSchema?: string;
	auditDatabase?: string;
	rmqUrl?: string;
	applicationName?: string;
	/** Pass your TypeORM DataSource if it is not available globally (e.g. TypeORM is in a non-global module). */
	dataSource?: DataSource;
}

let MEZGEB_OPTIONS: MezgebModuleOptions | null = null;

export function setMezgebOptions(options?: MezgebModuleOptions): void {
	MEZGEB_OPTIONS = options ?? null;
}

export function getMezgebOptions(): MezgebModuleOptions | null {
	return MEZGEB_OPTIONS;
}

export function getAuditTableName(): string {
	return (
		MEZGEB_OPTIONS?.auditLogTable ?? process.env.AUDIT_LOG_TABLE ?? "audit_logs"
	);
}

export function getAuditCommandTableName(): string {
	return (
		MEZGEB_OPTIONS?.auditCommandTable ??
		process.env.AUDIT_COMMAND_TABLE ??
		"audit_log_commands"
	);
}

export function getAuditTableSchema(): string {
	return MEZGEB_OPTIONS?.auditSchema ?? process.env.AUDIT_LOC_SCHEMA ?? "audit";
}

export function getAuditDatabaseName(): string {
	return (
		MEZGEB_OPTIONS?.auditDatabase ??
		process.env.AUDIT_DATABASE_NAME ??
		"audit_db"
	);
}

export function getRmqUrl(): string {
	return (
		MEZGEB_OPTIONS?.rmqUrl ??
		process.env.RMQ_URL ??
		process.env.RABBITMQ_URL ??
		"amqp://guest:guest@localhost:5672/"
	);
}

export function getApplicationName(): string {
	return (
		MEZGEB_OPTIONS?.applicationName ??
		process.env.APPLICATION_NAME ??
		process.env.APP_NAME ??
		"DEFAULT"
	);
}
