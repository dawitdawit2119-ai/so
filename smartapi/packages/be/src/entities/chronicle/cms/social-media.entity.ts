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
} from "typeorm";
import { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";
import { Unit } from "../../iam/organization-structure/unit.entity";

export enum ESocialMediaType {
	FACEBOOK = "FACEBOOK",
	TWITTER = "TWITTER",
	LINKEDIN = "LINKEDIN",
	INSTAGRAM = "INSTAGRAM",
	YOUTUBE = "YOUTUBE",
	TELEGRAM = "TELEGRAM",
	TIKTOK = "TIKTOK",
	WEBSITE = "WEBSITE",
}

const schema = "chronicle";
@Entity({
	name: "social_media",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class SocialMedia extends EthiopianDateTenantAudit {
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

	@Column({ type: "varchar" })
	type: ESocialMediaType;

	@Column({ type: "jsonb" })
	name: LocaleValidationDto;

	@Column()
	link: string;

	@Column({ type: "boolean", name: "is_active", default: true })
	isActive: boolean;
}
