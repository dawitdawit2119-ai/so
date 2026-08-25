import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";
import { TenantAudit } from "../../modules/typeorm/audit.entity";
import { LocaleValidationDto } from "../../utils/dtos/locale-validation.dto";
import { MinioFileOptions } from "../../modules/minio/minio.type";
import { EExhibitOpeningType } from "../../utils/enums/cms/cms.enum";

const schema = "booking";
@Entity({
	name: "exhibits",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class Exhibit extends TenantAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "jsonb", name: "name" })
	name: LocaleValidationDto;

	@Column({ type: "text", name: "description" })
	description: string;

	@Column({ type: "text", name: "content" })
	content: string;

	@Column({ type: "text", name: "location" })
	location: string;

	@Column({ type: "varchar", name: "opening_type" })
	openingType: EExhibitOpeningType;

	@Column({ type: "timestamp", nullable: true, name: "start_date" })
	startDate?: Date;

	@Column({ type: "timestamp", nullable: true, name: "end_date" })
	endDate?: Date;

	@Column({ type: "jsonb", nullable: true })
	fileInfo?: MinioFileOptions;

	@Column({ type: "boolean", default: false })
	isCurrent: boolean;

	@Column({ type: "boolean", nullable: false, default: false })
	uploadedSuccessfully: boolean;
}
