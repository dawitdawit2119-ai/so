import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";
import { TenantAudit } from "../../modules/typeorm/audit.entity";
import { LocaleValidationDto } from "../../utils/dtos/locale-validation.dto";
import { MinioFileOptions } from "../../modules/minio/minio.type";

const schema = "booking";
@Entity({
	name: "testimonials",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class Testimonial extends TenantAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "jsonb", name: "author_name" })
	authorName: LocaleValidationDto;

	@Column({ type: "jsonb", name: "author_title" })
	authorTitle: LocaleValidationDto;

	@Column({ type: "jsonb", name: "content" })
	content: LocaleValidationDto;

	@Column({ type: "jsonb", name: "company" })
	company: LocaleValidationDto;

	@Column({ type: "int" })
	rating: number;

	@Column({ type: "boolean", name: "is_active" })
	isActive: boolean;

	@Column({ type: "jsonb", nullable: true })
	fileInfo?: MinioFileOptions;

	@Column({ type: "boolean", nullable: false, default: false })
	uploadedSuccessfully: boolean;

	@Column({ type: "boolean", default: false })
	isCurrent: boolean;
}
