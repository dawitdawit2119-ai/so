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
	OneToOne,
} from "typeorm";
import { MinioFileOptions } from "../../../modules/minio/minio.type";
import { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";
import { Unit } from "../../iam/organization-structure/unit.entity";
import { NewsCategory } from "./news-category.entity";

const schema = "chronicle";
@Entity({
	name: "news",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class News extends EthiopianDateTenantAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "uuid", name: "unit_id" })
	unitId: string;

	@ManyToOne(
		() => Unit,
		(unit) => unit.news,
		{ nullable: true, onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "unit_id" })
	unit?: Unit;

	@Column({ type: "uuid", name: "news_category_id" })
	newsCategoryId: string;

	@ManyToOne(
		() => NewsCategory,
		(category) => category.news,
		{ nullable: true, onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "news_category_id" })
	newsCategory?: NewsCategory;

	@Column({ type: "jsonb", nullable: false })
	fileInfo: MinioFileOptions;

	@Column({ type: "boolean", nullable: false, default: false })
	uploadedSuccessfully: boolean;

	@Column({ type: "boolean", default: false })
	isCurrent: boolean;

	@Column({ type: "jsonb" })
	title: LocaleValidationDto;

	@Column({ type: "jsonb" })
	body: LocaleValidationDto;

	@Column({ type: "jsonb", name: "sub_title" })
	subTitle: LocaleValidationDto;

	@Column({ type: "boolean", name: "is_active", default: true })
	isActive: boolean;

	@Column({ type: "boolean", name: "is_featured", default: false })
	isFeatured: boolean;
}
