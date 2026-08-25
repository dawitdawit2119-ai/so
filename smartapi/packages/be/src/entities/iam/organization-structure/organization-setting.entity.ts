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
import { Organization } from "./organization.entity";

const schema = "iam";
@Entity({
	schema,
	name: "organization_settings",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class OrganizationSetting extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "uuid", name: "organization_id" })
	organizationId: string;

	@ManyToOne(
		() => Organization,
		(organization) => organization.settings,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "organization_id" })
	organization?: Organization;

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
