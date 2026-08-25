import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm";
import { TenantAudit } from "../../modules/typeorm/audit.entity";
import { LocaleValidationDto } from "../../utils/dtos/locale-validation.dto";
import { MinioFileOptions } from "../../modules/minio/minio.type";
import { News } from "./news.entity";

const schema = "booking";
@Entity({
	name: "news_categories",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class NewsCategory extends TenantAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "jsonb", name: "title" })
	name: LocaleValidationDto;

	@Column({ type: "jsonb", name: "description" })
	description: LocaleValidationDto;

	@Column({ type: "jsonb", nullable: true })
	fileInfo?: MinioFileOptions;

	@Column({ type: "boolean", nullable: false, default: false })
	uploadedSuccessfully: boolean;

	@Column({ type: "boolean", default: false })
	isCurrent: boolean;

	@OneToMany(
		() => News,
		(news) => news.newsCategory,
	)
	newses: News[];
}
