import { Audit } from "../../../modules/typeorm/audit.entity";
import { Entity, Column, PrimaryGeneratedColumn, JoinColumn } from "typeorm";
import { Record as R } from "../record/record.entity";
import { ManyToOne } from "typeorm";
import {
	EMailBoxRecordStatus,
	EReceiverROStatus,
} from "../../../utils/enums/statuses/workflow-status.enum";
import { Unit } from "../../iam/organization-structure/unit.entity";
import { RecordType } from "../record/record-type.entity";
import { ERecordType } from "../../../utils/enums/statuses/record-type.enum";

const schema = "record";
@Entity({
	name: "record_box",
	schema,
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class RecordBox extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "text", nullable: true, name: "amharic_created_at" })
	amharicCreatedAt: string;

	@Column({ type: "varchar", default: EMailBoxRecordStatus.DRAFT })
	status: EMailBoxRecordStatus;

	@Column({ type: "text", nullable: true })
	remark?: string;

	@Column({ type: "varchar", nullable: true, name: "receiver_ro_status" })
	receiverROStatus?: EReceiverROStatus;

	@Column({ name: "unit_id" })
	unitId: string;

	@ManyToOne(
		() => Unit,
		(e) => e.recordBoxes,
		{ nullable: false },
	)
	@JoinColumn({ name: "unit_id" })
	unit: Unit;

	@Column({ name: "record_id" })
	recordId: string;

	@ManyToOne(
		() => R,
		(record) => record.recordBoxes,
		{
			nullable: false,
		},
	)
	@JoinColumn({ name: "record_id" })
	record: R;

	@Column({ name: "record_type" })
	recordTypeKey: ERecordType;

	@ManyToOne(
		() => RecordType,
		(recordType) => recordType.recordBoxes,
		{
			nullable: false,
			onUpdate: "CASCADE",
		},
	)
	@JoinColumn({
		name: "record_type",
		referencedColumnName: "key",
		foreignKeyConstraintName: "fk_record_box_type",
	})
	recordType: RecordType;
}
