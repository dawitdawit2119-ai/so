import { EthiopianDateAudit } from "../../../modules/typeorm/audit.entity";
import { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";
import { Column, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { Entity } from "typeorm/decorator/entity/Entity";
import { Resource } from "./resource.entity";
import { TemplateSetting } from "./template_setting.entity";

const schema = "record";
@Entity({
	name: "resource_type",
	schema,
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class ResourceType extends EthiopianDateAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ unique: true })
	code: string;

	@Column({ type: "jsonb" })
	name: LocaleValidationDto;

	@Column({ nullable: true, type: "jsonb" })
	description: LocaleValidationDto;

	@OneToMany(
		() => Resource,
		(r) => r.resourceType,
	)
	resources: Resource[];

	@OneToMany(
		() => TemplateSetting,
		(r) => r.resourceType,
	)
	templateSettings: TemplateSetting[];
}
