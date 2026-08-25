import { EthiopianDateAudit } from "../../../modules/typeorm/audit.entity";
import { Column, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { Entity } from "typeorm/decorator/entity/Entity";
import { TemplateSetting } from "./template_setting.entity";
import { TemplateSettingValue } from "./template_setting_value.entity";

const schema = "record";

export enum TemplateSettingValueChangeType {
	CREATE = "create",
	UPDATE = "update",
	REVERT = "revert",
	RESTORE = "restore",
}

@Entity({
	name: "template_setting_value_history",
	schema,
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class TemplateSettingValueHistory extends EthiopianDateAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "uuid", name: "template_setting_value_id", nullable: true })
	templateSettingValueId?: string;

	@ManyToOne(() => TemplateSettingValue, {
		onDelete: "SET NULL",
		nullable: true,
	})
	@JoinColumn({ name: "template_setting_value_id" })
	templateSettingValue?: TemplateSettingValue;

	@Column({ type: "uuid", name: "template_setting_id" })
	templateSettingId: string;

	@ManyToOne(() => TemplateSetting, { onDelete: "CASCADE" })
	@JoinColumn({ name: "template_setting_id" })
	templateSetting: TemplateSetting;

	@Column({ type: "uuid", name: "unit_id", nullable: true })
	unitId?: string;

	@Column({ type: "jsonb", nullable: true })
	value?: Record<string, unknown>;

	@Column({ type: "uuid", name: "resource_id", nullable: true })
	resourceId?: string;

	@Column({ type: "uuid", name: "changed_by" })
	changedBy: string;

	@Column({ type: "varchar", name: "change_type" })
	changeType: TemplateSettingValueChangeType;
}
