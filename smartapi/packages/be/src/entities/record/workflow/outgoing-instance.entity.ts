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
import { EOutgoingWorkflowStatus } from "../../../utils/enums/statuses/workflow-status.enum";
import { EmployeePosition } from "../../iam/organization-structure/employee-position.entity";
import { Position } from "../../iam/organization-structure/position.entity";
import { Record as R } from "../record/record.entity";
import { OutgoingHistory } from "./outgoing-history.entity";
import { RequestFormDocumentWorkflow } from "./request-form-document-workflow.entity";
import { WorkflowStepDefinition } from "./workflow-step-definition.entity";

const schema = "record";
@Entity({
	name: "outgoing_instance",
	schema,
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class OutgoingInstance extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id?: string;

	@Column({ type: "varchar", default: EOutgoingWorkflowStatus.ACTIVE })
	status: EOutgoingWorkflowStatus;

	@Column({ name: "is_current", type: "boolean", default: true })
	isCurrent: boolean;

	@Column({ name: "current_step_id", nullable: true })
	currentStepId: string;

	@ManyToOne(
		() => Position,
		(e) => e.outgoingInstances,
		{ nullable: false },
	)
	@JoinColumn({ name: "current_step_id" })
	currentStep?: Position;

	@Column({ name: "current_step_definition_id", type: "uuid", nullable: true })
	currentStepDefinitionId?: string | null;

	@ManyToOne(() => WorkflowStepDefinition, {
		nullable: true,
		onDelete: "SET NULL",
	})
	@JoinColumn({ name: "current_step_definition_id" })
	currentStepDefinition?: WorkflowStepDefinition;

	@OneToMany(
		() => RequestFormDocumentWorkflow,
		(documentWorkflow) => documentWorkflow.outgoingInstance,
	)
	documentWorkflows?: RequestFormDocumentWorkflow[];

	@OneToMany(
		() => OutgoingHistory,
		(outgoingHistory) => outgoingHistory.outgoingInstance,
		{
			cascade: true,
			onDelete: "CASCADE",
		},
	)
	outgoingHistories?: OutgoingHistory[];

	@Column({ name: "on_review", type: "boolean", default: false })
	onReview?: boolean;

	@Column({ name: "review_start_date", type: "timestamptz", nullable: true })
	reviewStartDate?: Date;

	@Column({ name: "amharic_review_start_date", type: "text", nullable: true })
	amharicReviewStartDate?: string;

	@Column({ name: "completed_at", type: "timestamptz", nullable: true })
	completedAt?: Date;

	@Column({ name: "amharic_completed_at", type: "text", nullable: true })
	amharicCompletedAt?: string;

	@Column({ name: "completed_by_id", nullable: true })
	completedById?: string;

	@ManyToOne(
		() => EmployeePosition,
		(e) => e.completedOutgoingInstances,
		{ nullable: false },
	)
	@JoinColumn({ name: "completed_by_id" })
	completedBy?: EmployeePosition;

	@Column({ name: "dispatched_at", type: "timestamptz", nullable: true })
	dispatchedAt?: Date;

	@Column({ name: "amharic_dispatched_at", type: "text", nullable: true })
	amharicDispatchedAt?: string;

	@Column({ name: "dispatched_by_id", nullable: true })
	dispatchedById?: string;

	@ManyToOne(
		() => EmployeePosition,
		(e) => e.dispatchedOutgoingInstances,
		{ nullable: false },
	)
	@JoinColumn({ name: "dispatched_by_id" })
	dispatchedBy?: EmployeePosition;

	@Column({ name: "record_id" })
	recordId: string;

	@ManyToOne(
		() => R,
		(record) => record.outgoingInstances,
		{
			nullable: false,
		},
	)
	@JoinColumn({ name: "record_id" })
	record?: R;
}
