import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	PrimaryGeneratedColumn,
} from "typeorm";
import { User } from "./user.entity";
import { Audit } from "../../../modules/typeorm/audit.entity";
import { DocumentaryRequirement } from "./documentary-requirement.entity";
import { EUserDocument } from "../../../utils/enums/user.enum";
import { MinioFileOptions } from "../../../modules/minio/minio.type";
import { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";

const schema = "iam";
@Entity({
	schema,
	name: "user_documents",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class UserDocument extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ name: "user_id" })
	userId: string;

	@Column({ name: "document_id" })
	documentId: string;

	@Column({ name: "uploaded_successfully", default: false })
	uploadedSuccessfully: boolean;

	@Column({ name: "is_current", default: false })
	isCurrent: boolean;

	@Column({ name: "approved_at", type: "timestamp", nullable: true })
	approvedAt: Date;

	@Column({ name: "locale_approved_at", type: "jsonb", nullable: true })
	localeApprovedAt: LocaleValidationDto;

	@Column({ name: "approved_by_id", type: "uuid", nullable: true })
	approvedById: string;

	@ManyToOne(
		() => User,
		(user) => user.userDocuments,
	)
	@JoinColumn({ name: "approved_by" })
	approvedBy: User;

	@Column({ type: "varchar", default: EUserDocument.PENDING })
	status: EUserDocument;

	@Column({ type: "jsonb" })
	fileInfo?: MinioFileOptions;

	@ManyToOne(
		() => User,
		(user) => user.userDocuments,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "user_id" })
	user: User;

	@ManyToOne(
		() => DocumentaryRequirement,
		(doc) => doc.userDocuments,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "document_id" })
	document: DocumentaryRequirement;
}
