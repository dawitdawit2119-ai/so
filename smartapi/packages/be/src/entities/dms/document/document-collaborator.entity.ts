import {
	Check,
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	OneToMany,
	PrimaryGeneratedColumn,
	Unique,
} from "typeorm";
import { EDocumentCollaboratorRole } from "../../../modules/only-office/only-office.type";
import { EthiopianDateAudit } from "../../../modules/typeorm/audit.entity";
import { EmployeePosition } from "../../iam/organization-structure/employee-position.entity";
import { User } from "../../iam/user/user.entity";
import { DocumentVersion } from "./document-version.entity";
import { DocumentCollaboratorUnit } from "./document-collaborator-unit.entity";
import { Document } from "./document.entity";
import { Folder } from "./folder.entity";

const schema = "dms";
@Entity({
	schema,
	name: "document_collaborators",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Unique("UQ_document_user_collaborator", ["documentId", "userId"])
@Unique("UQ_folder_user_collaborator", ["folderId", "userId"])
@Check(
	`("document_id" IS NOT NULL AND "folder_id" IS NULL) OR ("document_id" IS NULL AND "folder_id" IS NOT NULL)`,
)
export class DocumentCollaborator extends EthiopianDateAudit {
	@PrimaryGeneratedColumn("uuid")
	id?: string;

	@Column({ name: "is_active", default: true })
	isActive: boolean;

	@Column({ name: "document_id", nullable: true })
	documentId?: string;

	@ManyToOne(
		() => Document,
		(document) => document.collaborators,
		{
			onDelete: "CASCADE",
		},
	)
	@JoinColumn({ name: "document_id" })
	document?: Document;

	@Column({ name: "folder_id", nullable: true })
	folderId?: string;

	@ManyToOne(
		() => Folder,
		(folder) => folder.collaborators,
		{
			onDelete: "CASCADE",
		},
	)
	@JoinColumn({ name: "folder_id" })
	folder?: Folder;

	@Column({ name: "employee_position_id", nullable: true })
	employeePositionId?: string;

	@ManyToOne(
		() => EmployeePosition,
		(employeePosition) => employeePosition.documentCollaborators,
		{ nullable: true },
	)
	@JoinColumn({ name: "employee_position_id" })
	employeePosition?: EmployeePosition;

	@Column({ type: "uuid", name: "user_id" })
	userId: string;

	@ManyToOne(
		() => User,
		(user) => user.documentCollaborations,
		{
			nullable: false,
			onUpdate: "CASCADE",
			onDelete: "CASCADE",
		},
	)
	@JoinColumn({ name: "user_id" })
	user?: User;

	@Column({
		type: "varchar",
		default: EDocumentCollaboratorRole.VIEWER,
	})
	role: EDocumentCollaboratorRole;

	@Column({ name: "can_download", default: true })
	canDownload: boolean;

	@Column({ name: "shared_unit_id", nullable: true })
	sharedUnitId?: string;

	/** Set only for temporary request-form workflow-managed shares. */
	@Column({ name: "request_form_record_id", type: "uuid", nullable: true })
	requestFormRecordId?: string | null;

	@Column({
		name: "request_form_step_definition_id",
		type: "uuid",
		nullable: true,
	})
	requestFormStepDefinitionId?: string | null;

	@ManyToOne(() => DocumentCollaboratorUnit, {
		nullable: true,
		onDelete: "SET NULL",
	})
	@JoinColumn({ name: "shared_unit_id" })
	sharedUnit?: DocumentCollaboratorUnit;

	@OneToMany(
		() => DocumentVersion,
		(documentVersion) => documentVersion.editor,
		{
			cascade: true,
		},
	)
	versions?: DocumentVersion[];
}
