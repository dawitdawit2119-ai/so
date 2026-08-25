import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	ManyToOne,
	JoinColumn,
	CreateDateColumn,
	UpdateDateColumn,
	OneToMany,
} from "typeorm";
import { User } from "../iam/user/user.entity";
import { SocialMediaPostAccountMapping } from "./social-media-post-account-mapping.entity";
import { TenantAudit } from "../../modules/typeorm/audit.entity";
import { MinioFileOptions } from "../../modules/minio/minio.type";
import { LocaleValidationDto } from "../../utils/dtos/locale-validation.dto";

const schema = "booking";
@Entity({
	name: "social_media_posts",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class SocialMediaPost extends TenantAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "jsonb" })
	title: LocaleValidationDto;

	@Column({ type: "jsonb" })
	content: LocaleValidationDto;

	@Column({ type: "jsonb", nullable: true })
	caption: LocaleValidationDto;

	@Column({ type: "timestamp", nullable: true, name: "scheduled_at" })
	scheduledAt: Date;

	@ManyToOne(() => User, { onDelete: "CASCADE" })
	@JoinColumn({ name: "created_by_id" })
	createdBy: User;

	@Column({ name: "created_by_id" })
	createdById: string;

	@Column({ type: "jsonb", nullable: true })
	fileInfo?: MinioFileOptions;

	@Column({ type: "boolean", nullable: false, default: false })
	uploadedSuccessfully: boolean;

	@Column({ type: "boolean", default: false })
	isCurrent: boolean;

	@OneToMany(
		() => SocialMediaPostAccountMapping,
		(mapping) => mapping.socialMediaPost,
		{
			cascade: true,
		},
	)
	mappings: SocialMediaPostAccountMapping[];
}
