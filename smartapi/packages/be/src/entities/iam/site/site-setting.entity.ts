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
import { Site } from "./site.entity";

const schema = "iam";
@Entity({
	schema,
	name: "site_settings",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class SiteSetting extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "uuid", name: "site_id" })
	siteId: string;

	@ManyToOne(
		() => Site,
		(site) => site.settings,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "site_id" })
	site?: Site;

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
