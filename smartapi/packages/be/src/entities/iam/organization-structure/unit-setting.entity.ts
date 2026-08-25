import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	PrimaryGeneratedColumn,
} from "typeorm";
import { Audit } from "../../../modules/typeorm/audit.entity";
import type { MinioFileOptions } from "../../../modules/minio/minio.type";
import { ESettingType } from "../../../utils/enums/iam/setting-type.enum";
import { Unit } from "./unit.entity";

const schema = "iam";
@Entity({
	schema,
	name: "unit_settings",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class UnitSetting extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "uuid", name: "unit_id" })
	unitId: string;

	@ManyToOne(
		() => Unit,
		(unit) => unit.settings,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "unit_id" })
	unit?: Unit;

	@Column({ type: "varchar" })
	key: string;

	@Column({ type: "varchar", name: "display_name" })
	displayName: string;

	@Column({ type: "jsonb", name: "display_name_locale", nullable: true })
	displayNameLocale?: Record<string, string>;

	@Column({ type: "varchar", default: ESettingType.VALUE })
	type: ESettingType;

	@Column({ type: "varchar", nullable: true })
	value?: string;

	@Column({ type: "jsonb", nullable: true })
	metadata?: MinioFileOptions;

	presigned?: any;
}
