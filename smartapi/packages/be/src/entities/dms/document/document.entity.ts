import {
	Column,
	DeleteDateColumn,
	Entity,
	Index,
	JoinColumn,
	ManyToOne,
	OneToMany,
	PrimaryGeneratedColumn,
	Unique,
} from "typeorm";
import {
	EDocumentType,
	EFileType,
} from "../../../modules/only-office/only-office.type";
import { EthiopianDateAudit } from "../../../modules/typeorm/audit.entity";
import type { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";
import { EmployeePosition } from "../../iam/organization-structure/employee-position.entity";
import { Organization } from "../../iam/organization-structure/organization.entity";
import { Unit } from "../../iam/organization-structure/unit.entity";
import { User } from "../../iam/user/user.entity";
import { RetentionRule } from "../retention.entity";
import { DocumentCollaborator } from "./document-collaborator.entity";
import { DocumentCollaboratorUnit } from "./document-collaborator-unit.entity";
import { DocumentReadHistory } from "./document-read-history.entity";
import { DocumentTemplate } from "./document-template.entity";
import { DocumentVersion } from "./document-version.entity";
import { FavoriteDocument } from "./favorite.entity";
import { Folder } from "./folder.entity";

const schema = "dms";
@Entity({
	schema,
	name: "documents",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Unique(["slug", "folderId"])
export class Document extends EthiopianDateAudit {
	@PrimaryGeneratedColumn("uuid")
	id?: string;

	@DeleteDateColumn({ name: "deleted_at", type: "timestamptz", nullable: true })
	deletedAt?: Date;

	@Column({ name: "name", type: "jsonb" })
	name: LocaleValidationDto;

	@Index("IDX_dms_documents_search_vector", { synchronize: false })
	@Column({
		name: "search_vector",
		type: "tsvector",
		asExpression:
			"to_tsvector('english', coalesce(name ->> 'en', '') || ' ' || coalesce(name ->> 'am', ''))",
		generatedType: "STORED",
		select: false,
		insert: false,
		update: false,
	})
	searchVector?: string;

	@Column({ unique: true })
	slug: string;

	@Column({ name: "organization_id" })
	organizationId: string;

	@Column({ name: "unit_id" })
	unitId: string;

	@Column({ name: "document_type", type: "varchar" })
	documentType: EDocumentType;

	/** Business form kind for request-form workflow (nullable for normal docs) */
	@Column({ name: "request_form_type", type: "varchar", nullable: true })
	requestFormType?: string | null;

	/**
	 * Set when the document is linked to a request-form workflow submit.
	 * Users may only view (OnlyOffice view mode); stamp merge may still write versions.
	 */
	@Column({
		name: "is_locked_for_request_form",
		type: "boolean",
		default: false,
	})
	isLockedForRequestForm: boolean;

	@Column({
		name: "request_form_locked_at",
		type: "timestamptz",
		nullable: true,
	})
	requestFormLockedAt?: Date | null;

	@Column({ name: "is_template", type: "boolean", default: false })
	isTemplate?: boolean;

	@ManyToOne(
		() => Organization,
		(organization) => organization.documents,
	)
	@JoinColumn({ name: "organization_id" })
	organization?: Organization;

	@ManyToOne(
		() => Unit,
		(unit) => unit.documents,
	)
	@JoinColumn({ name: "unit_id" })
	unit?: Unit;

	@Column({ name: "initiator_id", nullable: true })
	@Index()
	initiatorId?: string;

	@Column({ name: "user_id" })
	@Index()
	userId: string;

	@Column({ name: "folder_id", type: "uuid", nullable: true })
	folderId: string;

	@Column({
		name: "retention_until",
		type: "timestamptz",
		nullable: true,
	})
	retentionUntil?: Date;

	@Column({
		name: "retention_rule_id",
		type: "uuid",
		nullable: true,
	})
	retentionRuleId?: string;

	@ManyToOne(
		() => EmployeePosition,
		(employeePosition) => employeePosition.documents,
		{ nullable: true },
	)
	@JoinColumn({ name: "initiator_id" })
	initiator?: EmployeePosition;

	@ManyToOne(
		() => User,
		(user) => user.documents,
		{
			onDelete: "CASCADE",
			onUpdate: "CASCADE",
		},
	)
	@JoinColumn({ name: "user_id" })
	user?: User;

	@OneToMany(
		() => DocumentVersion,
		(documentVersion) => documentVersion.document,
		{
			cascade: true,
		},
	)
	versions?: DocumentVersion[];

	@OneToMany(
		() => DocumentCollaborator,
		(documentCollaborator) => documentCollaborator.document,
		{
			cascade: true,
		},
	)
	collaborators?: DocumentCollaborator[];

	@OneToMany(
		() => DocumentCollaboratorUnit,
		(unitShare) => unitShare.document,
		{ cascade: true },
	)
	collaboratorUnits?: DocumentCollaboratorUnit[];

	@OneToMany(
		() => DocumentReadHistory,
		(readHistory) => readHistory.document,
	)
	readHistories?: DocumentReadHistory[];

	@ManyToOne(
		() => Folder,
		(folder) => folder.documents,
		{ nullable: true, onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "folder_id" })
	folder?: Folder;

	@ManyToOne(
		() => RetentionRule,
		(retentionRule) => retentionRule.documents,
	)
	@JoinColumn({ name: "retention_rule_id" })
	retentionRule?: RetentionRule;

	@OneToMany(
		() => FavoriteDocument,
		(favoriteDocument) => favoriteDocument.document,
	)
	favoriteDocuments?: FavoriteDocument[];

	@OneToMany(
		() => DocumentTemplate,
		(documentTemplate) => documentTemplate.document,
		{
			onDelete: "CASCADE",
		},
	)
	documentTemplates?: DocumentTemplate[];
}
