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
import { EthiopianDateAudit } from "../../../modules/typeorm/audit.entity";
import type { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";
import { EmployeePosition } from "../../iam/organization-structure/employee-position.entity";
import { Organization } from "../../iam/organization-structure/organization.entity";
import { Unit } from "../../iam/organization-structure/unit.entity";
import { User } from "../../iam/user/user.entity";
import { DocumentCollaborator } from "./document-collaborator.entity";
import { DocumentCollaboratorUnit } from "./document-collaborator-unit.entity";
import { Document } from "./document.entity";
import { FavoriteDocument } from "./favorite.entity";

const schema = "dms";

@Entity({
	schema,
	name: "folders",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Unique(["slug", "parentId"])
export class Folder extends EthiopianDateAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@DeleteDateColumn({ name: "deleted_at", type: "timestamptz", nullable: true })
	deletedAt?: Date;

	@Column({ name: "name", type: "jsonb" })
	name: LocaleValidationDto;

	@Index("IDX_dms_folders_search_vector", { synchronize: false })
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

	@Column()
	slug: string;

	@Column({ name: "organization_id" })
	organizationId: string;

	@Column({ name: "unit_id" })
	unitId: string;

	@Column({ name: "initiator_id" })
	initiatorId: string;

	@Column({ name: "user_id" })
	userId: string;

	@Column({ name: "parent_id", nullable: true })
	parentId?: string;

	@ManyToOne(
		() => Organization,
		(organization) => organization.folders,
	)
	@JoinColumn({ name: "organization_id" })
	organization?: Organization;

	@ManyToOne(
		() => Unit,
		(unit) => unit.folders,
	)
	@JoinColumn({ name: "unit_id" })
	unit?: Unit;

	@ManyToOne(
		() => Folder,
		(folder) => folder.children,
		{ nullable: true, onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "parent_id" })
	parent?: Folder;

	@OneToMany(
		() => Folder,
		(folder) => folder.parent,
	)
	children?: Folder[];

	@OneToMany(
		() => Document,
		(document) => document.folder,
		{
			onDelete: "CASCADE",
		},
	)
	documents?: Document[];

	@ManyToOne(
		() => EmployeePosition,
		(employeePosition) => employeePosition.folders,
	)
	@JoinColumn({ name: "initiator_id" })
	initiator?: EmployeePosition;

	@ManyToOne(
		() => User,
		(user) => user.folders,
		{
			onDelete: "CASCADE",
			onUpdate: "CASCADE",
		},
	)
	@JoinColumn({ name: "user_id" })
	user?: User;

	@OneToMany(
		() => FavoriteDocument,
		(favoriteDocument) => favoriteDocument.folder,
	)
	favoriteDocuments?: FavoriteDocument[];

	@OneToMany(
		() => DocumentCollaborator,
		(documentCollaborator) => documentCollaborator.folder,
	)
	collaborators?: DocumentCollaborator[];

	@OneToMany(
		() => DocumentCollaboratorUnit,
		(unitShare) => unitShare.folder,
		{ cascade: true },
	)
	collaboratorUnits?: DocumentCollaboratorUnit[];
}
