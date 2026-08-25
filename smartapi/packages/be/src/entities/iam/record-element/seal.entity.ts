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

const schema = "iam";
@Entity({
	schema,
	name: "seals",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class Seal extends Audit {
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

	@Column({ name: "unit_id", nullable: true })
	unitId: string;

	@OneToMany(
		() => RecordContent,
		(rc) => rc.seal,
		{ cascade: true },
	)
	recordContents?: RecordContent[];

	@OneToMany(
		() => RecordContent,
		(rc) => rc.attachmentSeal,
		{ cascade: true },
	)
	recordAttachmentSeals?: RecordContent[];

	@ManyToOne(
		() => Unit,
		(unit) => unit.seals,
	)
	@JoinColumn({ name: "unit_id" })
	unit?: Unit;
}
