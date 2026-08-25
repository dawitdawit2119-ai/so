import {
	Column,
	Entity,
	Index,
	JoinColumn,
	ManyToOne,
	PrimaryGeneratedColumn,
} from "typeorm";
import { EthiopianDateAudit } from "../../../modules/typeorm/audit.entity";
import { User } from "../../iam/user/user.entity";
import { DocumentVersion } from "./document-version.entity";
import { Document } from "./document.entity";

const schema = "dms";

@Entity({
	schema,
	name: "document_read_histories",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Index("IDX_dms_read_history_user_id", ["user"])
export class DocumentReadHistory extends EthiopianDateAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ name: "document_id" })
	@Index("IDX_dms_read_history_document_id")
	documentId: string;

	@Column({ name: "document_version_id", nullable: true })
	documentVersionId?: string;

	@ManyToOne(
		() => User,
		(user) => user.documentReadHistories,
		{
			nullable: false,
			onUpdate: "CASCADE",
			onDelete: "CASCADE",
		},
	)
	@JoinColumn({ name: "user_id" })
	user: User;

	@Column({ name: "employee_position_id", nullable: true })
	employeePositionId?: string;

	@ManyToOne(
		() => Document,
		(document) => document.readHistories,
		{
			onDelete: "CASCADE",
		},
	)
	@JoinColumn({ name: "document_id" })
	document?: Document;

	@ManyToOne(() => DocumentVersion, { onDelete: "SET NULL", nullable: true })
	@JoinColumn({ name: "document_version_id" })
	documentVersion?: DocumentVersion;
}
