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
import { EthiopianDateAudit } from "../../../modules/typeorm/audit.entity";
import { EmployeePosition } from "../../iam/organization-structure/employee-position.entity";
import { User } from "../../iam/user/user.entity";
import { Document } from "./document.entity";
import { Folder } from "./folder.entity";

const schema = "dms";
@Entity({
	schema,
	name: "favorite_documents",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Unique(["userId", "documentId"])
@Unique(["userId", "folderId"])
@Check(`NOT ("document_id" IS NULL AND "folder_id" IS NULL)`)
@Check(`NOT ("document_id" IS NOT NULL AND "folder_id" IS NOT NULL)`)
export class FavoriteDocument extends EthiopianDateAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ name: "employee_position_id" })
	employeePositionId: string;

	@ManyToOne(
		() => EmployeePosition,
		(u) => u.favoriteDocuments,
	)
	@JoinColumn({ name: "employee_position_id" })
	@Index()
	employeePosition: EmployeePosition;

	@Column({ name: "user_id" })
	@Index()
	userId: string;

	@ManyToOne(
		() => User,
		(user) => user.favoriteDocuments,
		{ onDelete: "CASCADE", onUpdate: "CASCADE" },
	)
	@JoinColumn({ name: "user_id" })
	user?: User;

	@Column({ name: "document_id", nullable: true })
	documentId?: string;

	@Column({ name: "folder_id", nullable: true })
	folderId?: string;

	@ManyToOne(
		() => Document,
		(d) => d.favoriteDocuments,
		{ nullable: true, onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "document_id" })
	document?: Document;

	@ManyToOne(
		() => Folder,
		(f) => f.favoriteDocuments,
		{ nullable: true, onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "folder_id" })
	folder?: Folder;
}
