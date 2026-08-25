import {
	EthiopianDateTenantAudit,
	TenantAudit,
} from "../../../modules/typeorm/audit.entity";
import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	ManyToOne,
	JoinColumn,
	OneToMany,
} from "typeorm";
import { MinioFileOptions } from "../../../modules/minio/minio.type";
import { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";
import { Unit } from "../../iam/organization-structure/unit.entity";
import { News } from "./news.entity";

const schema = "chronicle";
@Entity({
	name: "news_category",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class NewsCategory extends EthiopianDateTenantAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "uuid", name: "unit_id" })
	unitId: string;

	@ManyToOne(
		() => Unit,
		(unit) => unit.goal,
		{ nullable: true, onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "unit_id" })
	unit?: Unit;

	@Column({ type: "jsonb", nullable: false })
	fileInfo: MinioFileOptions;

	@Column({ type: "boolean", nullable: false, default: false })
	uploadedSuccessfully: boolean;

	@Column({ type: "boolean", default: false })
	isCurrent: boolean;

	@Column({ type: "jsonb", name: "news_category_title" })
	newsCategoryTitle: LocaleValidationDto;

	@Column({ type: "text" })
	color: string;

	@Column({ type: "jsonb", name: "news_category_description" })
	newsCategoryDescription: LocaleValidationDto;

	@Column({ type: "boolean", name: "is_active", default: true })
	isActive: boolean;

	@OneToMany(
		() => News,
		(news) => news.newsCategory,
		{
			cascade: true,
		},
	)
	news?: News;
}
