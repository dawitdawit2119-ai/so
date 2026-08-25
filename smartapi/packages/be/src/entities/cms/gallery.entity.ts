import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";
import { TenantAudit } from "../../modules/typeorm/audit.entity";
import {
	LocaleValidationDto,
	LocaleArrayValidationDto,
} from "../../utils/dtos/locale-validation.dto";
import { MinioFileOptions } from "../../modules/minio/minio.type";

const schema = "booking";
@Entity({
	name: "gallerys",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class Gallery extends TenantAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "jsonb", name: "title" })
	title: LocaleValidationDto;

	@Column({ type: "jsonb", name: "description" })
	description: LocaleValidationDto;

	@Column({ type: "jsonb", name: "tags" })
	tags: LocaleArrayValidationDto;

	@Column({ type: "jsonb", nullable: true })
	fileInfo?: MinioFileOptions;

	@Column({ type: "boolean", nullable: false, default: false })
	uploadedSuccessfully: boolean;

	@Column({ type: "boolean", default: false })
	isCurrent: boolean;

	@Column({ type: "integer", name: "sort_order" })
	sortOrder: number;
}
