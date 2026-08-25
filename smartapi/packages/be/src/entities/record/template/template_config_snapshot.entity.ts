import { EthiopianDateAudit } from "../../../modules/typeorm/audit.entity";
import { Column, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { Entity } from "typeorm/decorator/entity/Entity";
import { Template } from "./template.entity";
import { Unit } from "../../iam/organization-structure/unit.entity";

const schema = "record";

export type TemplateConfigSnapshotPayload = {
	setting: Record<string, unknown>;
	resourceIdsByCode: Record<string, string | null | undefined>;
};

@Entity({
	name: "template_config_snapshot",
	schema,
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class TemplateConfigSnapshot extends EthiopianDateAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "uuid", name: "template_id" })
	templateId: string;

	@ManyToOne(() => Template, { onDelete: "CASCADE" })
	@JoinColumn({ name: "template_id" })
	template: Template;

	@Column({ type: "uuid", name: "unit_id", nullable: true })
	unitId?: string;

	@ManyToOne(() => Unit, { onDelete: "CASCADE", nullable: true })
	@JoinColumn({ name: "unit_id" })
	unit?: Unit;

	@Column({ type: "int" })
	version: number;

	@Column({ type: "jsonb" })
	config: TemplateConfigSnapshotPayload;

	@Column({ type: "uuid", name: "published_by" })
	publishedBy: string;

	@Column({ type: "timestamptz", name: "published_at" })
	publishedAt: Date;
}
