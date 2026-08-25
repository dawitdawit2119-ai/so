import {
	Check,
	Column,
	Entity,
	Index,
	JoinColumn,
	ManyToOne,
	PrimaryGeneratedColumn,
	Unique,
} from "typeorm";
import {
	EDocumentCollaboratorRole,
	EDocumentShareScope,
} from "../../../modules/only-office/only-office.type";
import { EthiopianDateAudit } from "../../../modules/typeorm/audit.entity";
import { Unit } from "../../iam/organization-structure/unit.entity";
import { Document } from "./document.entity";
import { Folder } from "./folder.entity";

const schema = "dms";

@Entity({
	schema,
	name: "document_collaborator_units",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Index("UQ_document_position_share", ["documentId", "parentUnitId"], {
	unique: true,
	where: `"document_id" IS NOT NULL AND "share_scope" = 'position' AND "parent_unit_id" IS NOT NULL`,
})
@Index("UQ_folder_position_share", ["folderId", "parentUnitId"], {
	unique: true,
	where: `"folder_id" IS NOT NULL AND "share_scope" = 'position' AND "parent_unit_id" IS NOT NULL`,
})
@Unique("UQ_document_unit_collaborator", ["documentId", "unitId"])
@Unique("UQ_folder_unit_collaborator", ["folderId", "unitId"])
@Check(
	`("document_id" IS NOT NULL AND "folder_id" IS NULL) OR ("document_id" IS NULL AND "folder_id" IS NOT NULL)`,
)
export class DocumentCollaboratorUnit extends EthiopianDateAudit {
	@PrimaryGeneratedColumn("uuid")
	id?: string;

	@Column({ name: "is_active", default: true })
	isActive: boolean;

	@Column({ name: "document_id", nullable: true })
	documentId?: string;

	@ManyToOne(
		() => Document,
		(document) => document.collaboratorUnits,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "document_id" })
	document?: Document;

	@Column({ name: "folder_id", nullable: true })
	folderId?: string;

	@ManyToOne(
		() => Folder,
		(folder) => folder.collaboratorUnits,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "folder_id" })
	folder?: Folder;

	/** IAM unit id (unit share) or IAM unit id of the department position (department share, FK-safe). */
	@Column({ name: "unit_id" })
	unitId: string;

	@ManyToOne(
		() => Unit,
		(unit) => unit.documentCollaboratorUnits,
	)
	@JoinColumn({ name: "unit_id" })
	unit?: Unit;

	@Column({
		type: "varchar",
		name: "share_scope",
		default: EDocumentShareScope.DEPARTMENT,
	})
	shareScope: EDocumentShareScope;

	/** Parent unit when shareScope is team; IAM position id when shareScope is department. */
	@Column({ name: "parent_unit_id", nullable: true })
	parentUnitId?: string;

	@Column({
		type: "varchar",
		default: EDocumentCollaboratorRole.VIEWER,
	})
	role: EDocumentCollaboratorRole;

	@Column({ name: "can_download", default: true })
	canDownload: boolean;
}
