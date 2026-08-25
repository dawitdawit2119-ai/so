import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";
import { Audit } from "../../../modules/typeorm/audit.entity";
import type { MinioFileOptions } from "../../../modules/minio/minio.type";
import { ESettingType } from "../../../utils/enums/iam/setting-type.enum";

const schema = "iam";
@Entity({
	schema,
	name: "system_settings",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class SystemSetting extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "varchar" })
	key: string;

	@Column({ type: "varchar", name: "display_name" })
	displayName: string;

	@Column({ type: "varchar", default: ESettingType.VALUE })
	type: ESettingType;

	@Column({ type: "varchar", nullable: true })
	value?: string;

	@Column({ type: "jsonb", nullable: true })
	metadata?: MinioFileOptions;

	presigned?: any;
}
