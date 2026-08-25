import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	OneToOne,
	PrimaryGeneratedColumn,
} from "typeorm";
import { AuditLog } from "./audit-log.entity";
import { AuditCommandTableName, AuditTableSchema } from "../../mezgeb.enum";

@Entity({ name: AuditCommandTableName, schema: AuditTableSchema })
export class AuditLogCommand {
	@PrimaryGeneratedColumn("uuid")
	id?: string;

	@Column({
		type: "timestamptz",
		default: () => "CURRENT_TIMESTAMP",
		name: "created_at",
	})
	createdAt!: Date;

	@Column({ type: "timestamptz", nullable: true, name: "deleted_at" })
	deletedAt?: Date;

	@Column({ type: "jsonb" })
	entity: any;

	@Column({ type: "text", name: "entity_id" })
	entityId!: string;

	@Column({ name: "entity_name" })
	entityName!: string;

	@Column({ type: "jsonb", nullable: true })
	payload?: {
		name?: string;
		id: string;
		description?: string;
	};

	@Column({ type: "jsonb", nullable: true })
	changes?:
		| {
				field: string;
				from: any;
				to: any;
		  }[]
		| null;

	@Column({ type: "varchar", name: "query_method" })
	queryMethod!:
		| "INSERT"
		| "UPDATE"
		| "DELETE"
		| "INSERT_CHILD"
		| "DELETE_CHILD";

	@Column({ nullable: true })
	query?: string;

	@Column({ type: "varchar", array: true, nullable: true })
	parameters?: any[];

	@Column({ default: "Draft" })
	status!: "Draft" | "Commit" | "Rollback";

	@Column({ nullable: true, name: "parent_id" })
	parentId?: string;

	@OneToOne(
		() => AuditLogCommand,
		(auditLog) => auditLog.parent,
	)
	@JoinColumn({ name: "parent_id" })
	parent?: AuditLogCommand;

	@Column({ nullable: true, name: "audit_log_id" })
	auditLogId?: string;

	@ManyToOne(
		() => AuditLog,
		(auditLog) => auditLog.commands,
		{
			onDelete: "CASCADE",
		},
	)
	@JoinColumn({ name: "audit_log_id" })
	auditLog?: AuditLog;
}
