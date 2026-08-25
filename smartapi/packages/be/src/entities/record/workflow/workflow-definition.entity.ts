import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	OneToMany,
	PrimaryGeneratedColumn,
} from "typeorm";
import { Audit } from "../../../modules/typeorm/audit.entity";
import { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";
import {
	ERequestFormBundleMode,
	ERequestFormCompletionMode,
	ERequestFormSubmissionMode,
	ERequestFormType,
} from "../../../utils/enums/statuses/request-form.enum";
import { Unit } from "../../iam/organization-structure/unit.entity";
import { Record } from "../record/record.entity";
import { WorkflowStepDefinition } from "./workflow-step-definition.entity";

const schema = "record";

@Entity({
	schema,
	name: "workflow_definitions",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class WorkflowDefinition extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ name: "unit_id", type: "uuid" })
	unitId: string;

	@ManyToOne(() => Unit, { onDelete: "CASCADE" })
	@JoinColumn({ name: "unit_id" })
	unit?: Unit;

	/** When set, this definition is a per-record override; null = unit global default. */
	@Column({ name: "record_id", type: "uuid", nullable: true })
	recordId?: string | null;

	@ManyToOne(() => Record, { nullable: true, onDelete: "CASCADE" })
	@JoinColumn({ name: "record_id" })
	record?: Record;

	/** Global template this record override was derived from (optional). */
	@Column({ name: "source_definition_id", type: "uuid", nullable: true })
	sourceDefinitionId?: string | null;

	@ManyToOne(() => WorkflowDefinition, { nullable: true, onDelete: "SET NULL" })
	@JoinColumn({ name: "source_definition_id" })
	sourceDefinition?: WorkflowDefinition;

	@Column({ name: "request_type_key", type: "varchar" })
	requestTypeKey: ERequestFormType;

	@Column({ type: "jsonb" })
	name: LocaleValidationDto;

	@Column({ type: "jsonb", nullable: true })
	description?: LocaleValidationDto;

	@Column({ name: "is_active", type: "boolean", default: true })
	isActive: boolean;

	@Column({
		name: "submission_mode",
		type: "varchar",
		default: ERequestFormSubmissionMode.WITH_LETTER,
	})
	submissionMode: ERequestFormSubmissionMode;

	@Column({
		name: "completion_mode",
		type: "varchar",
		default: ERequestFormCompletionMode.SEND_TO_RO,
	})
	completionMode: ERequestFormCompletionMode;

	/** Letter-with-attached-forms routes stamp every linked form and fill budget on `summary`. */
	@Column({
		name: "bundle_mode",
		type: "varchar",
		default: ERequestFormBundleMode.NONE,
	})
	bundleMode: ERequestFormBundleMode;

	/** When completionMode is handoff_to_summary, the requestTypeKey for phase-2 summary workflow. */
	@Column({
		name: "summary_target_request_type_key",
		type: "varchar",
		nullable: true,
	})
	summaryTargetRequestTypeKey?: ERequestFormType | null;

	/** IAM position that receives DMS collaborator access when a client workflow completes. */
	@Column({
		name: "summary_producer_position_id",
		type: "uuid",
		nullable: true,
	})
	summaryProducerPositionId?: string | null;

	@OneToMany(
		() => WorkflowStepDefinition,
		(step) => step.workflowDefinition,
		{ cascade: true },
	)
	steps?: WorkflowStepDefinition[];
}
