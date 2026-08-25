import {
	Column,
	CreateDateColumn,
	Entity,
	OneToMany,
	PrimaryGeneratedColumn,
	UpdateDateColumn,
} from "typeorm";
import { AuditLogCommand } from "./audit-log-command.entity";
import {
	AuditTableName,
	AuditTableSchema,
	EAuditLogRequestMethod,
} from "../../mezgeb.enum";

@Entity({ name: AuditTableName, schema: AuditTableSchema })
export class AuditLog {
	@PrimaryGeneratedColumn("uuid")
	id?: string;

	@CreateDateColumn({
		type: "timestamptz",
		default: () => "CURRENT_TIMESTAMP",
		name: "created_at",
	})
	createdAt!: Date;

	@UpdateDateColumn({
		type: "timestamptz",
		default: () => "CURRENT_TIMESTAMP",
		name: "updated_at",
	})
	updatedAt!: Date;

	@Column({ type: "varchar", name: "request_method" })
	requestMethod!: EAuditLogRequestMethod;

	@Column()
	application!: string;

	@Column()
	module!: string;

	@Column({ type: "jsonb", nullable: true, name: "request_body" })
	requestBody: any;

	@Column({ type: "jsonb", nullable: true, name: "request_header" })
	requestHeader: any;

	@Column({ name: "status_code" })
	statusCode!: number;

	@Column({ name: "ip_address" })
	ipAddress!: string;

	@Column({ name: "execution_time" })
	executionTime?: number;

	@Column({ default: "Draft" })
	status!: "Draft" | "Commit" | "Rollback";

	@Column({ type: "jsonb", nullable: true, name: "user" })
	user: any;

	@OneToMany(
		() => AuditLogCommand,
		(auditLog) => auditLog.auditLog,
	)
	commands?: AuditLogCommand[];
}
