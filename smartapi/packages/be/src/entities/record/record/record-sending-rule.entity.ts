import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	PrimaryGeneratedColumn,
} from "typeorm";
import { Audit } from "../../../modules/typeorm/audit.entity";
import { Unit } from "../../iam/organization-structure/unit.entity";
import { PositionType } from "../../iam/organization-structure/position-type.entity";
import { Position } from "../../iam/organization-structure/position.entity";
import { ERecordType } from "../../../utils/enums/statuses/record-type.enum";

export enum ERecordSendingRuleRecipientType {
	ALL = "all",
	POSITION_TYPE = "position_type",
	EXTERNAL_ORGANIZATION = "external_organization",
}

const schema = "record";

/** One permitted recipient category in a unit's record-sending matrix. */
@Entity({
	schema,
	name: "record_sending_rules",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class RecordSendingRule extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ name: "unit_id", type: "uuid" })
	unitId: string;

	@ManyToOne(() => Unit, { onDelete: "CASCADE" })
	@JoinColumn({ name: "unit_id" })
	unit?: Unit;

	@Column({ name: "sender_position_type_id", type: "uuid", nullable: true })
	senderPositionTypeId?: string | null;

	@ManyToOne(() => PositionType, { onDelete: "CASCADE" })
	@JoinColumn({ name: "sender_position_type_id" })
	senderPositionType?: PositionType;

	@Column({ name: "sender_position_id", type: "uuid", nullable: true })
	senderPositionId?: string | null;

	@ManyToOne(() => Position, { nullable: true, onDelete: "CASCADE" })
	@JoinColumn({ name: "sender_position_id" })
	senderPosition?: Position;

	@Column({ name: "record_type", type: "varchar" })
	recordType: ERecordType;

	@Column({ name: "recipient_type", type: "varchar" })
	recipientType: ERecordSendingRuleRecipientType;

	@Column({ name: "recipient_position_type_id", type: "uuid", nullable: true })
	recipientPositionTypeId?: string | null;

	@ManyToOne(() => PositionType, { nullable: true, onDelete: "CASCADE" })
	@JoinColumn({ name: "recipient_position_type_id" })
	recipientPositionType?: PositionType;

	@Column({ name: "recipient_position_id", type: "uuid", nullable: true })
	recipientPositionId?: string | null;

	@ManyToOne(() => Position, { nullable: true, onDelete: "CASCADE" })
	@JoinColumn({ name: "recipient_position_id" })
	recipientPosition?: Position;
}
