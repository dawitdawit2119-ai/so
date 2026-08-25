import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	PrimaryGeneratedColumn,
	Unique,
} from "typeorm";
import { MinioFileOptions } from "../../../modules/minio/minio.type";
import { Audit } from "../../../modules/typeorm/audit.entity";
import { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";
import {
	ERequestFormSignAlignment,
	ERequestFormSignComponent,
} from "../../../utils/enums/statuses/request-form.enum";
import { EmployeePosition } from "../../iam/organization-structure/employee-position.entity";
import { Record as R } from "../record/record.entity";
import { OutgoingInstance } from "./outgoing-instance.entity";
import { WorkflowStepDefinition } from "./workflow-step-definition.entity";

const schema = "record";

/**
 * Snapshot of a configurable SIGN step applied to a request-form document.
 * It is intentionally separate from the fixed Prepared/Checked/Approved slots.
 */
@Entity({
	schema,
	name: "form_action_signatures",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Unique(["recordId", "documentId", "stepKey"])
export class FormActionSignature extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ name: "record_id", type: "uuid" })
	recordId: string;

	@ManyToOne(() => R, { onDelete: "CASCADE" })
	@JoinColumn({ name: "record_id" })
	record?: R;

	@Column({ name: "document_id", type: "uuid" })
	documentId: string;

	@Column({ name: "document_version_id", type: "uuid", nullable: true })
	documentVersionId?: string | null;

	@Column({ name: "workflow_step_definition_id", type: "uuid", nullable: true })
	workflowStepDefinitionId?: string | null;

	@ManyToOne(() => WorkflowStepDefinition, {
		onDelete: "SET NULL",
		nullable: true,
	})
	@JoinColumn({ name: "workflow_step_definition_id" })
	workflowStepDefinition?: WorkflowStepDefinition;

	@Column({ name: "step_key", type: "varchar" })
	stepKey: string;

	@Column({ type: "varchar" })
	placeholder: string;

	/** Plain-text value written by a configurable WRITE workflow action. */
	@Column({ name: "text_value", type: "text", nullable: true })
	textValue?: string | null;

	@Column({ type: "jsonb" })
	components: ERequestFormSignComponent[];

	@Column({ type: "varchar" })
	alignment: ERequestFormSignAlignment;

	@Column({ type: "jsonb", nullable: true })
	name?: LocaleValidationDto | null;

	@Column({ name: "signature_file_info", type: "jsonb", nullable: true })
	signatureFileInfo?: MinioFileOptions | null;

	@Column({ name: "teeter_file_info", type: "jsonb", nullable: true })
	teeterFileInfo?: MinioFileOptions | null;

	@Column({ name: "employee_position_id", type: "uuid", nullable: true })
	employeePositionId?: string | null;

	@ManyToOne(() => EmployeePosition, { onDelete: "SET NULL", nullable: true })
	@JoinColumn({ name: "employee_position_id" })
	employeePosition?: EmployeePosition;

	@Column({ name: "outgoing_instance_id", type: "uuid", nullable: true })
	outgoingInstanceId?: string | null;

	@ManyToOne(() => OutgoingInstance, { onDelete: "SET NULL", nullable: true })
	@JoinColumn({ name: "outgoing_instance_id" })
	outgoingInstance?: OutgoingInstance;
}
