import { EthiopianDateAudit } from "../../../modules/typeorm/audit.entity";
import { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";
import { Column, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { Entity } from "typeorm/decorator/entity/Entity";
import { TemplateSetting } from "./template_setting.entity";

const schema = "record";
@Entity({
	name: "template",
	schema,
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class Template extends EthiopianDateAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ unique: true })
	code: string;

	@Column({ type: "jsonb" })
	name: LocaleValidationDto;

	@Column({ nullable: true, type: "jsonb" })
	description: LocaleValidationDto;

	@Column({ type: "boolean", default: true })
	isActive: boolean;

	@OneToMany(
		() => TemplateSetting,
		(templateSetting) => templateSetting.template,
	)
	templateSettings: TemplateSetting[];
}
