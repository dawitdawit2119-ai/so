import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	ManyToOne,
	JoinColumn,
} from "typeorm";
import { TenantAudit } from "../../modules/typeorm/audit.entity";
import {
	LocaleValidationDto,
	LocaleArrayValidationDto,
} from "../../utils/dtos/locale-validation.dto";
import { MinioFileOptions } from "../../modules/minio/minio.type";
import { ENewsStatus } from "../../utils/enums/cms/cms.enum";
import { NewsCategory } from "./news-category.entity";

const schema = "booking";
@Entity({ name: "news", synchronize: process.env.DATABASE_SCHEMA === schema })
export class News extends TenantAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "jsonb", name: "title" })
	title: LocaleValidationDto;

	@Column({ unique: true })
	slug: string;

	@Column({ type: "jsonb", name: "description" })
	description: LocaleValidationDto;

	@Column({ type: "jsonb", name: "content" })
	content: LocaleValidationDto;

	@Column({ type: "jsonb", name: "location" })
	location: LocaleValidationDto;

	@Column({ type: "jsonb", name: "read_time_label" })
	readTimeLabel: LocaleValidationDto;

	@Column({ type: "jsonb", name: "tags" })
	tags: LocaleArrayValidationDto;

	@Column({ type: "jsonb", nullable: true })
	fileInfo?: MinioFileOptions;

	@Column({ type: "boolean", nullable: false, default: false })
	uploadedSuccessfully: boolean;

	@Column({ type: "boolean", default: false })
	isCurrent: boolean;

	@Column({ type: "timestamp", nullable: true, name: "published_at" })
	publishedAt: Date;

	@Column({ type: "varchar", name: "status" })
	status: ENewsStatus;

	@ManyToOne(
		() => NewsCategory,
		(newsCategory) => newsCategory.newses,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "news_category_id" })
	newsCategory: NewsCategory;

	@Column({ type: "uuid", name: "news_category_id" })
	newsCategoryId: string;
}
