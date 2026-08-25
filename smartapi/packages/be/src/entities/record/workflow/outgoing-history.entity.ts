import { Audit } from "../../../modules/typeorm/audit.entity";
import {
	Entity,
	Column,
	PrimaryGeneratedColumn,
	JoinColumn,
	OneToOne,
} from "typeorm";
import { Record as R } from "../record/record.entity";
import { ManyToOne } from "typeorm";
import { EOutgoingWorkflowStatus } from "../../../utils/enums/statuses/workflow-status.enum";
import { Position } from "../../iam/organization-structure/position.entity";
import {
	ERecordWorkflowAction,
	TRecordHistory,
} from "../../../utils/types/iam/record.type";
import { OutgoingInstance } from "./outgoing-instance.entity";
import { EmployeePosition } from "../../iam/organization-structure/employee-position.entity";
import { RecordContent } from "../record/record-content.entity";

const schema = "record";
@Entity({
	name: "outgoing_history",
	schema,
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class OutgoingHistory extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id?: string;

	@Column({ name: "amharic_created_at", type: "text", nullable: true })
	amharicCreatedAt?: string;

	@Column({ type: "varchar", name: "action" })
	action: ERecordWorkflowAction;

	@Column({ type: "integer", name: "version" })
	version: number;

	@Column({ type: "varchar", nullable: true })
	comment: string;

	@Column({ type: "boolean", name: "is_current", default: true })
	isCurrent: boolean;

	@Column({ name: "employee_position_id", nullable: true })
	employeePositionId: string;

	@Column({ name: "delegator_employee_position_id", nullable: true })
	delegatorEmployeePositionId?: string;

	@Column({ type: "boolean", name: "is_with_delegation", default: false })
	isWithDelegation?: boolean;

	@Column({ name: "review_start_date", type: "timestamptz", nullable: true })
	reviewStartDate?: Date;

	@Column({ name: "amharic_review_start_date", type: "text", nullable: true })
	amharicReviewStartDate?: string;

	@ManyToOne(
		() => EmployeePosition,
		(e) => e.outgoingHistories,
		{ nullable: false },
	)
	@JoinColumn({ name: "employee_position_id" })
	employeePosition?: EmployeePosition;

	@ManyToOne(
		() => EmployeePosition,
		(e) => e.delegatedOutgoingHistories,
		{ nullable: false },
	)
	@JoinColumn({ name: "delegator_employee_position_id" })
	delegatedEmployeePosition?: EmployeePosition;

	@Column({ name: "position_id", nullable: true })
	positionId: string;

	@ManyToOne(
		() => Position,
		(e) => e.outgoingHistories,
	)
	@JoinColumn({ name: "position_id" })
	position?: Position;

	@Column({ name: "record_id" })
	recordId: string;

	@ManyToOne(
		() => R,
		(record) => record.outgoingHistories,
		{
			nullable: false,
		},
	)
	@JoinColumn({ name: "record_id" })
	record?: R;

	@Column({ name: "record_content_id" })
	recordContentId: string;

	@ManyToOne(
		() => RecordContent,
		(record) => record.outgoingHistories,
		{
			nullable: false,
		},
	)
	@JoinColumn({ name: "record_content_id" })
	recordContent?: RecordContent;

	@Column({ name: "outgoing_instance_id", nullable: true })
	outgoingInstanceId: string;

	@ManyToOne(
		() => OutgoingInstance,
		(oi) => oi.outgoingHistories,
	)
	@JoinColumn({ name: "outgoing_instance_id" })
	outgoingInstance?: OutgoingInstance;
}
