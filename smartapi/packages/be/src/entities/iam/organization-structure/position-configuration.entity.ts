import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	OneToOne,
	JoinColumn,
} from "typeorm";
import { Audit } from "../../../modules/typeorm/audit.entity";
import { Position } from "./position.entity";
import { PositionScopeToFetch } from "../../../utils/enums/iam/position-scope-to-fetch.enum";

const schema = "iam";
@Entity({
	schema,
	name: "position_configurations",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class PositionConfiguration extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({
		type: "boolean",
		default: false,
		name: "sms_notification_when_record_submitted",
	})
	smsNotificationWhenRecordSubmitted: boolean;

	@Column({
		type: "boolean",
		default: false,
		name: "email_notification_when_record_submitted",
	})
	emailNotificationWhenRecordSubmitted: boolean;

	@Column({
		type: "boolean",
		default: false,
		name: "inbox_notification_when_record_submitted",
	})
	inboxNotificationWhenRecordSubmitted: boolean;

	@Column({
		type: "boolean",
		default: true,
		name: "can_receive_record",
	})
	canReceiveRecord: boolean;

	@Column({
		type: "boolean",
		nullable: true,
		name: "skip_workflow_if_not_assigned",
	})
	skipWorkflowIfNotAssigned: boolean;

	@Column({ type: "uuid", name: "position_id" })
	positionId: string;

	@OneToOne(
		() => Position,
		(organization) => organization.configuration,
		{
			onDelete: "CASCADE",
		},
	)
	@JoinColumn({ name: "position_id" })
	position: Position;

	@Column({ type: "varchar", name: "position_scope_to_fetch", nullable: true })
	positionScopeToFetch?: PositionScopeToFetch;

	@Column({ type: "boolean", default: false, name: "can_receive_bank_records" })
	canReceiveBankRecords: boolean;
}
