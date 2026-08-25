import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";
import { TenantAudit } from "../../modules/typeorm/audit.entity";
import { LocaleValidationDto } from "../../utils/dtos/locale-validation.dto";
import { MinioFileOptions } from "../../modules/minio/minio.type";

const schema = "booking";
@Entity({
	name: "carousel_items",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class CarouselItem extends TenantAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "jsonb", name: "title" })
	title: LocaleValidationDto;

	@Column({ type: "jsonb", name: "description" })
	description: LocaleValidationDto;

	@Column({ type: "jsonb", name: "link_title" })
	linkTitle: LocaleValidationDto;

	@Column({ type: "text", name: "link" })
	link: string;

	@Column({ type: "integer", name: "sort_order" })
	sortOrder: number;

	@Column({ type: "jsonb", nullable: true })
	fileInfo?: MinioFileOptions;

	@Column({ type: "boolean", default: false })
	isCurrent: boolean;

	@Column({ type: "boolean", nullable: false, default: false })
	uploadedSuccessfully: boolean;
}
