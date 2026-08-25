import { EthiopianDateAudit } from "../../../modules/typeorm/audit.entity";
import { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";
import {
	Column,
	JoinColumn,
	ManyToOne,
	OneToMany,
	PrimaryGeneratedColumn,
} from "typeorm";
import { Entity } from "typeorm/decorator/entity/Entity";
import { ResourceType } from "./resource_type.entity";
import { Unit } from "../../iam/organization-structure/unit.entity";
import { TemplateSettingValue } from "./template_setting_value.entity";
import { MinioFileOptions } from "../../../modules/minio/minio.type";

const schema = "record";
@Entity({
	name: "resource",
	schema,
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class Resource extends EthiopianDateAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "uuid", name: "resource_type_id" })
	resourceTypeId: string;

	@ManyToOne(
		() => ResourceType,
		(rt) => rt.resources,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "resource_type_id" })
	resourceType: ResourceType;

	@Column({ type: "uuid", name: "unit_id", nullable: true })
	unitId: string;

	@ManyToOne(
		() => Unit,
		(u) => u.resources,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "unit_id" })
	unit: Unit;

	@Column({ type: "jsonb" })
	name: LocaleValidationDto;

	@Column({ nullable: true, type: "jsonb" })
	description: LocaleValidationDto;

	@Column({ type: "jsonb", nullable: false })
	fileInfo: MinioFileOptions;

	@Column({ type: "boolean", nullable: false, default: false })
	uploadedSuccessfully: boolean;

	@Column({ type: "boolean", default: false, name: "is_current" })
	isCurrent: boolean;

	@OneToMany(
		() => TemplateSettingValue,
		(tsv) => tsv.resource,
	)
	templateSettingValues: TemplateSettingValue[];
}
