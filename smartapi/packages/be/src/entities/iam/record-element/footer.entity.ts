import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	OneToMany,
	PrimaryGeneratedColumn,
} from "typeorm";
import { Audit } from "../../../modules/typeorm/audit.entity";
import type { MinioFileOptions } from "../../../modules/minio/minio.type";
import { Unit } from "../organization-structure/unit.entity";
import { RecordContent } from "../../record/record/record-content.entity";
import { RecordTemplate } from "../../record/record/record-template.entity";
import { Position } from "../organization-structure/position.entity";
import { ERecordType } from "../../../utils/enums/statuses/record-type.enum";

const schema = "iam";
@Entity({
	schema,
	name: "footers",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class RecordFooter extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id?: string;

	@Column({ type: "jsonb", nullable: false })
	fileInfo: MinioFileOptions;

	@Column({ type: "boolean", nullable: false, default: false })
	uploadedSuccessfully: boolean;

	@Column({ type: "boolean", default: false })
	isCurrent: boolean;

	@Column({ type: "jsonb", nullable: false })
	name: Record<string, string>;

	@Column({ type: "uuid", name: "position_id", nullable: true })
	positionId: string;

	@Column({ name: "record_type_key", nullable: true })
	recordTypeKey: ERecordType;

	@ManyToOne(
		() => Position,
		(position) => position.footers,
	)
	@JoinColumn({ name: "position_id" })
	position?: Position;

	@Column({ name: "unit_id", nullable: true })
	unitId: string;

	@ManyToOne(
		() => Unit,
		(unit) => unit.seals,
	)
	@JoinColumn({ name: "unit_id" })
	unit?: Unit;

	@OneToMany(
		() => RecordContent,
		(recordContents) => recordContents.footer,
		{
			cascade: true,
		},
	)
	recordContents: RecordContent[];

	@OneToMany(
		() => RecordTemplate,
		(template) => template.footer,
	)
	recordTemplates: RecordTemplate[];
}
