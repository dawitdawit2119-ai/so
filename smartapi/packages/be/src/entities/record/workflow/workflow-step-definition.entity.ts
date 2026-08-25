import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	PrimaryGeneratedColumn,
	Unique,
} from "typeorm";
import { Audit } from "../../../modules/typeorm/audit.entity";
import { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";
import {
	ERequestFormSignatureSlot,
	ERequestFormDocumentAccess,
	ERequestFormStepAction,
	ERequestFormType,
	TRequestFormSignConfig,
	TRequestFormWriteConfig,
} from "../../../utils/enums/statuses/request-form.enum";
import { Position } from "../../iam/organization-structure/position.entity";
import { WorkflowDefinition } from "./workflow-definition.entity";

const schema = "record";

@Entity({
	schema,
	name: "workflow_step_definitions",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Unique(["workflowDefinitionId", "stepOrder"])
@Unique(["workflowDefinitionId", "key"])
export class WorkflowStepDefinition extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ name: "workflow_definition_id", type: "uuid" })
	workflowDefinitionId: string;

	@ManyToOne(
		() => WorkflowDefinition,
		(definition) => definition.steps,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "workflow_definition_id" })
	workflowDefinition?: WorkflowDefinition;

	@Column({ name: "step_order", type: "integer" })
	stepOrder: number;

	@Column({ type: "varchar" })
	key: string;

	/**
	 * Retired steps remain for historical workflow cursors, stamps, and audit
	 * records, but are excluded when a new workflow is resolved.
	 */
	@Column({ name: "is_active", type: "boolean", default: true })
	isActive: boolean;

	@Column({ type: "jsonb" })
	name: LocaleValidationDto;

	@Column({ name: "position_id", type: "uuid" })
	positionId: string;

	@ManyToOne(() => Position, { onDelete: "RESTRICT" })
	@JoinColumn({ name: "position_id" })
	position?: Position;

	@Column({ type: "varchar" })
	action: ERequestFormStepAction;

	/** Temporary DMS access for this step's assigned position. */
	@Column({
		name: "document_access",
		type: "varchar",
		default: ERequestFormDocumentAccess.NONE,
	})
	documentAccess: ERequestFormDocumentAccess;

	/**
	 * DOCX content-control tags that the assignee may edit while this step is
	 * active. Empty means document-level editing only; it never grants access by
	 * itself unless documentAccess is EDIT.
	 */
	@Column({ name: "editable_fields", type: "jsonb", default: () => "'[]'" })
	editableFields: string[];

	/**
	 * Cross-definition convergence key. Steps with the same key wait for all
	 * document branches that contain the key, then group by compatible assignee/action.
	 * Defaults to `key` when omitted.
	 */
	@Column({ name: "merge_key", type: "varchar", nullable: true })
	mergeKey?: string | null;

	@Column({
		name: "signature_slot",
		type: "varchar",
		nullable: true,
	})
	signatureSlot?: ERequestFormSignatureSlot | null;

	@Column({
		name: "sign_config",
		type: "jsonb",
		nullable: true,
	})
	signConfig?: TRequestFormSignConfig | null;

	@Column({ name: "write_config", type: "jsonb", nullable: true })
	writeConfig?: TRequestFormWriteConfig | null;

	@Column({
		name: "send_back_target_step_key",
		type: "varchar",
		nullable: true,
	})
	sendBackTargetStepKey?: string | null;

	/**
	 * On handoff_to_summary steps: phase-2 request type (e.g. payment_summary).
	 * positionId on the same step is the summary producer position.
	 */
	@Column({
		name: "summary_target_request_type_key",
		type: "varchar",
		nullable: true,
	})
	summaryTargetRequestTypeKey?: ERequestFormType | null;
}
