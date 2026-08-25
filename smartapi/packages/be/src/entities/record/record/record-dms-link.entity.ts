import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	PrimaryGeneratedColumn,
} from "typeorm";
import { Audit } from "../../../modules/typeorm/audit.entity";
import { MinioFileOptions } from "../../../modules/minio/minio.type";
import {
	ERecordDmsLinkRole,
	ERequestFormType,
} from "../../../utils/enums/statuses/request-form.enum";
import { Record as R } from "./record.entity";
import { WorkflowDefinition } from "../workflow/workflow-definition.entity";

const schema = "record";

@Entity({
	schema,
	name: "record_dms_links",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class RecordDmsLink extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ name: "record_id", type: "uuid" })
	recordId: string;

	@ManyToOne(
		() => R,
		(record) => record.dmsLinks,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "record_id" })
	record?: R;

	@Column({ name: "document_id", type: "uuid" })
	documentId: string;

	@Column({ name: "document_version_id", type: "uuid", nullable: true })
	documentVersionId?: string | null;

	/** Pre-workflow content snapshot (user fills + signature placeholders) for re-merge. */
	@Column({ name: "base_document_version_id", type: "uuid", nullable: true })
	baseDocumentVersionId?: string | null;

	@Column({ type: "varchar" })
	role: ERecordDmsLinkRole;

	/** Route type captured at submission so bundled forms cannot be misclassified. */
	@Column({ name: "request_form_type", type: "varchar", nullable: true })
	requestFormType?: ERequestFormType | null;

	@Column({ name: "is_primary", type: "boolean", default: false })
	isPrimary: boolean;

	/** Optional route created specifically for this document on this record. */
	@Column({ name: "workflow_definition_id", type: "uuid", nullable: true })
	workflowDefinitionId?: string | null;

	@ManyToOne(() => WorkflowDefinition, { onDelete: "SET NULL", nullable: true })
	@JoinColumn({ name: "workflow_definition_id" })
	workflowDefinition?: WorkflowDefinition | null;

	/**
	 * Structured form field values filled during workflow
	 * (e.g. finance budget fields). Merged into the DMS form overlay.
	 */
	@Column({ name: "form_fields", type: "jsonb", nullable: true })
	formFields?: {
		budgetCode?: string;
		budgetAvailabilityCheckedBy?: string;
		budgetAvailabilityCheckedBySignatureFileInfo?: MinioFileOptions;
	} | null;
}
