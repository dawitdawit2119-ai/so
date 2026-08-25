import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";
import { TenantAudit } from "../../modules/typeorm/audit.entity";
import { LocaleValidationDto } from "../../utils/dtos/locale-validation.dto";
import { MinioFileOptions } from "../../modules/minio/minio.type";
import { AnnouncementType } from "../../utils/enums/cms/cms.enum";

const schema = "booking";
@Entity({
	name: "announcements",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class Announcement extends TenantAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "jsonb", name: "title" })
	title: LocaleValidationDto;

	@Column({ unique: true })
	slug: string;

	@Column({ type: "jsonb", name: "content" })
	content: LocaleValidationDto;

	@Column({ type: "jsonb", name: "meta_description" })
	metaDescription: LocaleValidationDto;

	@Column({ type: "varchar", name: "type" })
	type: AnnouncementType;

	@Column({ type: "timestamp", nullable: true, name: "publish_at" })
	publishAt: Date | null;

	@Column({ type: "timestamp", nullable: true, name: "expire_at" })
	expireAt: Date | null;

	@Column({ type: "jsonb", nullable: true })
	fileInfo?: MinioFileOptions;

	@Column({ type: "boolean", nullable: false, default: false })
	uploadedSuccessfully: boolean;

	@Column({ type: "boolean", default: false })
	isCurrent: boolean;
}
