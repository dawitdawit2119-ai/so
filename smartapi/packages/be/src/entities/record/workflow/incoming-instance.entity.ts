import {
	Column,
	Entity,
	JoinColumn,
	OneToMany,
	OneToOne,
	PrimaryGeneratedColumn,
} from "typeorm";
import { ManyToOne } from "typeorm";
import { Audit } from "../../../modules/typeorm/audit.entity";
import { EIncomingWorkflowStatus } from "../../../utils/enums/statuses/workflow-status.enum";
import { EmployeePosition } from "../../iam/organization-structure/employee-position.entity";
import { Position } from "../../iam/organization-structure/position.entity";
import { EmployeeSignature } from "../../iam/record-element/employee-signature.entity";
import { EmployeeStamp } from "../../iam/record-element/employee-stamp.entity";
import { RecordCC } from "../record/record-cc.entity";
import { Record as R } from "../record/record.entity";
import { IncomingInstanceComments } from "./incoming-instance-comments.entity";

const schema = "record";
@Entity({
	name: "incoming_instances",
	schema,
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class IncomingInstance extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id?: string;

	@Column({ type: "text", nullable: true, name: "amharic_created_at" })
	amharicCreatedAt: string;

	@Column({ type: "timestamptz", nullable: true, name: "reassigned_at" })
	reassignAt?: Date;

	@Column({ type: "text", nullable: true, name: "amharic_reassigned_at" })
	amharicReassignedAt?: string;

	@Column({ type: "timestamptz", nullable: true, name: "responded_at" })
	respondedAt?: Date;

	@Column({ type: "text", nullable: true, name: "amharic_responded_at" })
	amharicRespondedAt?: string;

	@Column({ type: "timestamptz", nullable: true, name: "replied_at" })
	repliedAt?: Date;

	@Column({ type: "text", nullable: true, name: "amharic_replied_at" })
	amharicRepliedAt?: string;

	@Column({ type: "varchar", default: EIncomingWorkflowStatus.DRAFT })
	status?: EIncomingWorkflowStatus;

	@Column({ name: "is_read", type: "boolean", default: false })
	isRead: boolean;

	@Column({ type: "text", nullable: true })
	comment?: string;

	@Column({ type: "timestamptz", nullable: true, name: "latest_remark_at" })
	latestRemarkAt?: Date;

	@Column({ name: "parent_assignment_id", type: "uuid", nullable: true })
	parentAssignmentId?: string;

	@Column({ name: "is_latest", type: "boolean", default: true })
	isLatest: boolean;

	@Column({ name: "assigner_id", type: "uuid", nullable: true })
	assignerId: string;

	@Column({ name: "assigner_position_id", type: "uuid", nullable: true })
	assignerPositionId: string;

	@Column({ name: "delegate_assignee_id", type: "uuid", nullable: true })
	delegateAssigneeId: string; // Deleagetd EMPLOYEE POSITION
	//
	@Column({ name: "assignee_id", type: "uuid", nullable: true })
	assigneeId: string; // EMPLOYEE POSITION
	//
	@Column({ name: "sharepoint_id", type: "varchar", nullable: true })
	sharepointId?: string;

	@Column({ name: "assignee_position_id" })
	assigneePositionId: string;

	@Column({ name: "record_id" })
	recordId: string;

	@ManyToOne(
		() => EmployeePosition,
		(e) => e.incomingInstances,
		{ nullable: false },
	)
	@JoinColumn({ name: "assignee_id" })
	assignee?: EmployeePosition;

	@ManyToOne(
		() => EmployeePosition,
		(e) => e.incomingInstances,
		{ nullable: false },
	)
	@JoinColumn({ name: "delegate_assignee_id" })
	delegateAssignee?: EmployeePosition;

	@ManyToOne(
		() => EmployeePosition,
		(e) => e.incomingInstances,
		{ nullable: true },
	)
	@JoinColumn({ name: "assigner_id" })
	assigner?: EmployeePosition;

	@ManyToOne(() => Position)
	@JoinColumn({ name: "assigner_position_id" })
	assignerPosition?: Position;

	@Column({ name: "record_cc_id", nullable: true })
	recordCCId?: string;

	@ManyToOne(
		() => RecordCC,
		(e) => e.incomingInstances,
		{ nullable: false },
	)
	@JoinColumn({ name: "record_cc_id" })
	recordCC?: RecordCC;

	@ManyToOne(
		() => Position,
		(e) => e.incomingInstances,
		{ nullable: false },
	)
	@JoinColumn({ name: "assignee_position_id" })
	assigneePosition?: Position;

	@ManyToOne(
		() => IncomingInstance,
		(instance) => instance.childAssignments,
		{ nullable: true },
	)
	@JoinColumn({ name: "parent_assignment_id" })
	parentAssignment?: IncomingInstance;

	@OneToMany(
		() => IncomingInstance,
		(instance) => instance.parentAssignment,
		{ nullable: true, cascade: true },
	)
	childAssignments?: IncomingInstance[];

	@ManyToOne(
		() => R,
		(record) => record.incomingInstances,
		{
			nullable: false,
		},
	)
	@JoinColumn({ name: "record_id" })
	record?: R;

	@OneToMany(
		() => IncomingInstanceComments,
		(c) => c.incomingInstance,
		{
			cascade: true,
			onDelete: "CASCADE",
		},
	)
	comments?: IncomingInstanceComments[];

	@OneToMany(
		() => R,
		(record) => record.inReplyToIncomingInstance,
		{ nullable: true, cascade: true },
	)
	replyRecords?: R[];

	@Column({ name: "signature_id", type: "uuid", nullable: true })
	signatureId?: string;

	@ManyToOne(
		() => EmployeeSignature,
		(signature) => signature.incomingInstances,
		{ nullable: true },
	)
	@JoinColumn({ name: "signature_id" })
	signature?: EmployeeSignature;

	@Column({ type: "uuid", name: "delegator_id", nullable: true })
	delegatorId?: string;

	@ManyToOne(
		() => EmployeePosition,
		(ep) => ep.delegatedSignatures,
		{ nullable: true },
	)
	@JoinColumn({ name: "delegator_id" })
	delegator?: EmployeePosition;

	@Column({ type: "boolean", name: "is_delegate", default: false })
	isDelegate?: boolean;

	@Column({ name: "teeter_id", type: "uuid", nullable: true })
	teeterId?: string;

	@ManyToOne(
		() => EmployeeStamp,
		(stamp) => stamp.incomingInstances,
		{ nullable: true },
	)
	@JoinColumn({ name: "teeter_id" })
	teeter?: EmployeeStamp;
}
