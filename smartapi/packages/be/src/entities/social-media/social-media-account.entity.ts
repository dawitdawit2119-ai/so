import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm";
import { SocialMediaPostAccountMapping } from "./social-media-post-account-mapping.entity";
import { TenantAudit } from "../../modules/typeorm/audit.entity";
import { LocaleValidationDto } from "../../utils/dtos/locale-validation.dto";
import { ESocialMediaPlatform } from "../../utils/enums/social-media/social-media.enum";

const schema = "booking";
@Entity({
	name: "social_media_accounts",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class SocialMediaAccount extends TenantAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "varchar" })
	platform: ESocialMediaPlatform;

	@Column({ type: "jsonb" })
	name: LocaleValidationDto;

	@Column({ type: "text", nullable: true, name: "access_token" })
	accessToken: string;

	@OneToMany(
		() => SocialMediaPostAccountMapping,
		(mapping) => mapping.socialMediaAccount,
	)
	mappings: SocialMediaPostAccountMapping[];
}
