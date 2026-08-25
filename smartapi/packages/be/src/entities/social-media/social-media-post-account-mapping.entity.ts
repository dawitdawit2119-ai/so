import {
	Entity,
	PrimaryGeneratedColumn,
	ManyToOne,
	JoinColumn,
	Column,
} from "typeorm";
import { SocialMediaAccount } from "./social-media-account.entity";
import { SocialMediaPost } from "./social-media-post.entity";
import { TenantAudit } from "../../modules/typeorm/audit.entity";
import { ESocialMediaPostStatus } from "../../utils/enums/social-media/social-media.enum";

const schema = "booking";
@Entity({
	name: "social_media_account_mappings",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class SocialMediaPostAccountMapping extends TenantAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@ManyToOne(
		() => SocialMediaPost,
		(post) => post.mappings,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "social_media_post_id" })
	socialMediaPost: SocialMediaPost;

	@Column({ name: "social_media_post_id" })
	socialMediaPostId: string;

	@ManyToOne(
		() => SocialMediaAccount,
		(account) => account.mappings,
		{
			onDelete: "CASCADE",
		},
	)
	@JoinColumn({ name: "social_media_account_id" })
	socialMediaAccount: SocialMediaAccount;

	@Column({ name: "social_media_account_id" })
	socialMediaAccountId: string;

	@Column({ type: "varchar", default: ESocialMediaPostStatus.PENDING })
	status: ESocialMediaPostStatus;

	@Column({ nullable: true })
	platformPostId: string;

	@Column({ type: "timestamptz", nullable: true })
	publishedAt: Date;
}
