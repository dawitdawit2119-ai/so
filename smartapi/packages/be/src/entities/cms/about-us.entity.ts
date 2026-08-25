import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";
import { TenantAudit } from "../../modules/typeorm/audit.entity";
import {
	LocaleNameValueValidationDto,
	LocaleValidationDto,
	LocaleArrayValidationDto,
} from "../../utils/dtos/locale-validation.dto";
import { MinioFileOptions } from "../../modules/minio/minio.type";

const schema = "booking";
@Entity({
	name: "about_us",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class AboutUs extends TenantAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "jsonb", name: "company_name" })
	companyName: LocaleValidationDto;

	@Column({ type: "jsonb", name: "slogan" })
	slogan: LocaleValidationDto;

	@Column({ type: "jsonb", name: "our_story" })
	ourStory: LocaleArrayValidationDto;

	@Column({ type: "jsonb", name: "features" })
	features: LocaleNameValueValidationDto;

	@Column({ type: "jsonb", name: "experience" })
	experience: LocaleNameValueValidationDto;

	@Column({ type: "jsonb", nullable: true })
	fileInfo?: MinioFileOptions;

	@Column({ type: "boolean", nullable: false, default: false })
	uploadedSuccessfully: boolean;

	@Column({ type: "boolean", default: false })
	isCurrent: boolean;

	@Column({ type: "jsonb", nullable: true })
	ourStoryFileInfo?: MinioFileOptions;
}
