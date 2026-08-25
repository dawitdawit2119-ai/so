import {
	Column,
	Entity,
	Index,
	JoinColumn,
	ManyToOne,
	PrimaryGeneratedColumn,
	Unique,
} from "typeorm";
import { Audit } from "../../../modules/typeorm/audit.entity";
import { ERequestFormDocumentWorkflowStatus } from "../../../utils/enums/statuses/request-form.enum";
import { Position } from "../../iam/organization-structure/position.entity";
import { RecordDmsLink } from "../record/record-dms-link.entity";
import { Record as R } from "../record/record.entity";
import { OutgoingInstance } from "./outgoing-instance.entity";
import { WorkflowDefinition } from "./workflow-definition.entity";
import { WorkflowStepDefinition } from "./workflow-step-definition.entity";

const schema = "record";

/**
 * Independent workflow cursor for one actionable form in an internal-memo bundle.
 * Outgoing instances are transient grouped work items; this row is the durable
 * per-document state.
 */
@Entity({
	schema,
	name: "request_form_document_workflows",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Unique(["recordDmsLinkId"])
@Index(["recordId", "status"])
@Index(["outgoingInstanceId"])
export class RequestFormDocumentWorkflow extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ name: "record_id", type: "uuid" })
	recordId: string;

	@ManyToOne(() => R, { onDelete: "CASCADE" })
	@JoinColumn({ name: "record_id" })
	record?: R;

	@Column({ name: "record_dms_link_id", type: "uuid" })
	recordDmsLinkId: string;

	@ManyToOne(() => RecordDmsLink, { onDelete: "CASCADE" })
	@JoinColumn({ name: "record_dms_link_id" })
	recordDmsLink?: RecordDmsLink;

	@Column({ name: "document_id", type: "uuid" })
	documentId: string;

	@Column({ name: "source_record_id", type: "uuid", nullable: true })
	sourceRecordId?: string | null;

	@ManyToOne(() => R, { onDelete: "SET NULL", nullable: true })
	@JoinColumn({ name: "source_record_id" })
	sourceRecord?: R | null;

	@Column({ name: "workflow_definition_id", type: "uuid" })
	workflowDefinitionId: string;

	@ManyToOne(() => WorkflowDefinition, { onDelete: "RESTRICT" })
	@JoinColumn({ name: "workflow_definition_id" })
	workflowDefinition?: WorkflowDefinition;

	@Column({ name: "current_step_definition_id", type: "uuid", nullable: true })
	currentStepDefinitionId?: string | null;

	@ManyToOne(() => WorkflowStepDefinition, {
		onDelete: "RESTRICT",
		nullable: true,
	})
	@JoinColumn({ name: "current_step_definition_id" })
	currentStepDefinition?: WorkflowStepDefinition | null;

	@Column({ name: "current_position_id", type: "uuid" })
	currentPositionId: string;

	@ManyToOne(() => Position, { onDelete: "RESTRICT" })
	@JoinColumn({ name: "current_position_id" })
	currentPosition?: Position;

	@Column({ name: "outgoing_instance_id", type: "uuid", nullable: true })
	outgoingInstanceId?: string | null;

	@ManyToOne(() => OutgoingInstance, { onDelete: "SET NULL", nullable: true })
	@JoinColumn({ name: "outgoing_instance_id" })
	outgoingInstance?: OutgoingInstance | null;

	@Column({
		type: "varchar",
		default: ERequestFormDocumentWorkflowStatus.WAITING,
	})
	status: ERequestFormDocumentWorkflowStatus;

	@Column({ name: "is_required", type: "boolean", default: true })
	isRequired: boolean;

	@Column({ name: "completed_at", type: "timestamptz", nullable: true })
	completedAt?: Date | null;
}
