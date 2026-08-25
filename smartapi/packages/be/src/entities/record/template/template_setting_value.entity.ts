import { EthiopianDateAudit } from "../../../modules/typeorm/audit.entity";
import { Column, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { Entity } from "typeorm/decorator/entity/Entity";
import { TemplateSetting } from "./template_setting.entity";
import { Resource } from "./resource.entity";
import { Unit } from "../../iam/organization-structure/unit.entity";

const schema = "record";
@Entity({
	name: "template_setting_value",
	schema,
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class TemplateSettingValue extends EthiopianDateAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "uuid", name: "template_setting_id" })
	templateSettingId: string;

	@ManyToOne(
		() => TemplateSetting,
		(ts) => ts.templateSettingValues,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "template_setting_id" })
	templateSetting: TemplateSetting;

	@Column({ type: "uuid", name: "unit_id", nullable: true })
	unitId?: string;

	@ManyToOne(
		() => Unit,
		(u) => u.templateSettingValues,
		{ onDelete: "CASCADE", nullable: true },
	)
	@JoinColumn({ name: "unit_id" })
	unit?: Unit;

	@Column({ type: "uuid", name: "resource_id", nullable: true })
	resourceId?: string;

	@ManyToOne(
		() => Resource,
		(r) => r.templateSettingValues,
		{ onDelete: "CASCADE", nullable: true },
	)
	@JoinColumn({ name: "resource_id" })
	resource?: Resource;

	@Column({ type: "jsonb", nullable: true })
	value?: Record<string, unknown>;
}
