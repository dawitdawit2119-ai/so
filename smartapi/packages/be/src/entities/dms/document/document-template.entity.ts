import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	PrimaryGeneratedColumn,
} from "typeorm";
import { MinioFileOptions } from "../../../modules/minio/minio.type";
import { EDocumentType } from "../../../modules/only-office/only-office.type";
import { EthiopianDateAudit } from "../../../modules/typeorm/audit.entity";
import { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";
import { EmployeePosition } from "../../iam/organization-structure/employee-position.entity";
import { Document } from "./document.entity";

const schema = "dms";

@Entity({
	schema,
	name: "document_templates",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class DocumentTemplate extends EthiopianDateAudit {
	@PrimaryGeneratedColumn("uuid")
	id?: string;

	@Column({ name: "document_id", type: "uuid" })
	documentId: string;

	@ManyToOne(
		() => Document,
		(d) => d.documentTemplates,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "document_id" })
	document?: Document;

	@Column({ name: "name", type: "jsonb" })
	name: LocaleValidationDto;

	@Column({ name: "file_info", type: "jsonb" })
	fileInfo: MinioFileOptions;

	@Column({ name: "uploaded_successfully", default: false })
	uploadedSuccessfully: boolean;

	@Column({ name: "is_current", default: false })
	isCurrent: boolean;

	@Column({ name: "document_type", type: "varchar" })
	documentType: EDocumentType;

	@Column({ name: "request_form_type", type: "varchar", nullable: true })
	requestFormType?: string | null;

	@Column({ name: "created_by_id", type: "uuid", nullable: true })
	createdById?: string;

	@ManyToOne(() => EmployeePosition, { nullable: true, onDelete: "SET NULL" })
	@JoinColumn({ name: "created_by_id" })
	createdBy?: EmployeePosition;
}
