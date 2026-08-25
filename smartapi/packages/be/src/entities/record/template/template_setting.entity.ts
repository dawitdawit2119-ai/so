import { EthiopianDateAudit } from "../../../modules/typeorm/audit.entity";
import { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";
import {
	Column,
	JoinColumn,
	ManyToOne,
	OneToMany,
	PrimaryGeneratedColumn,
	Unique,
} from "typeorm";
import { Entity } from "typeorm/decorator/entity/Entity";
import { Template } from "./template.entity";
import { ResourceType } from "./resource_type.entity";
import { TemplateSettingValue } from "./template_setting_value.entity";

const schema = "record";
@Entity({
	name: "template_setting",
	schema,
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Unique(["templateId", "code"])
export class TemplateSetting extends EthiopianDateAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "uuid", name: "template_id" })
	templateId: string;

	@ManyToOne(
		() => Template,
		(rt) => rt.templateSettings,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "template_id" })
	template: Template;

	@Column()
	code: string;

	@Column({ nullable: true })
	rank: string;

	@Column({ type: "jsonb" })
	name: LocaleValidationDto;

	@Column({ nullable: true, type: "jsonb" })
	description: LocaleValidationDto;

	@Column({ type: "uuid", name: "resource_type_id" })
	resourceTypeId: string;

	@ManyToOne(
		() => ResourceType,
		(rt) => rt.templateSettings,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "resource_type_id" })
	resourceType: ResourceType;

	@OneToMany(
		() => TemplateSettingValue,
		(tsv) => tsv.templateSetting,
		{
			cascade: true,
		},
	)
	templateSettingValues: TemplateSettingValue[];
}
