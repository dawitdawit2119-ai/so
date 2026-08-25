import {
	Column,
	CreateDateColumn,
	Entity,
	Index,
	PrimaryGeneratedColumn,
} from "typeorm";
import { ActivityAuditTableName, AuditTableSchema } from "../../mezgeb.enum";

@Entity({ name: ActivityAuditTableName, schema: AuditTableSchema })
@Index("IDX_activity_audits_object_type_id", ["objectType", "objectId"])
@Index("IDX_activity_audits_user_id_created", ["userId", "createdAt"], {
	where: `"outcome" = 'Success'`,
})
@Index("IDX_activity_audits_event_type_created", ["eventType", "createdAt"])
export class ActivityAudit {
	@PrimaryGeneratedColumn("uuid")
	id!: string;

	@CreateDateColumn({ type: "timestamptz", name: "created_at" })
	createdAt!: Date;

	@Column({ type: "timestamptz", name: "event_timestamp" })
	eventTimestamp!: Date;

	@Column({ type: "varchar", name: "event_type" })
	eventType!: string;

	@Column({ type: "varchar", name: "object_type" })
	objectType!: string;

	@Column({ type: "text", name: "object_id", nullable: true })
	objectId?: string;

	@Column({ type: "varchar", default: "Success" })
	outcome!: "Success" | "Failure";

	@Column({ type: "text", nullable: true })
	remark?: string;

	@Column({ type: "varchar" })
	application!: string;

	@Column({ type: "varchar" })
	module!: string;

	@Column({ type: "uuid", name: "request_id", nullable: true })
	requestId?: string;

	@Column({ type: "uuid", name: "user_id", nullable: true })
	userId?: string;

	@Column({ type: "uuid", name: "organization_id", nullable: true })
	organizationId?: string;

	@Column({ type: "uuid", name: "tenant_id", nullable: true })
	tenantId?: string;

	@Column({ type: "jsonb", nullable: true })
	user?: Record<string, any>;

	@Column({ type: "jsonb", nullable: true })
	payload?: Record<string, any>;

	@Column({ type: "jsonb", nullable: true })
	metadata?: Record<string, any>;
}
