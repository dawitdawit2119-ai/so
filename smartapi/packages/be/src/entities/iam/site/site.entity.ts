import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { SoftDeleteAudit } from "../../../modules/typeorm/audit.entity";
import { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";
import { SiteSetting } from "./site-setting.entity";

const schema = "iam";
@Entity({
	schema,
	name: "sites",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class Site extends SoftDeleteAudit {
	@PrimaryGeneratedColumn("uuid")
	id?: string;

	@Column({ type: "jsonb" })
	name: LocaleValidationDto;

	@Column({ unique: true })
	key: string;

	@Column({ type: "varchar" })
	domain: string;

	@OneToMany(
		() => SiteSetting,
		(setting) => setting.site,
	)
	settings?: SiteSetting[];
}
