import {
	EthiopianDateTenantAudit,
	TenantAudit,
} from "../../../modules/typeorm/audit.entity";
import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	ManyToOne,
	JoinColumn,
} from "typeorm";
import { Unit } from "../../iam/organization-structure/unit.entity";
import { MinioFileOptions } from "../../../modules/minio/minio.type";
import { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";

export enum EThemeType {
	PRIMARY_COLOR = "PRIMARY_COLOR",
	SECONDARY_COLOR = "SECONDARY_COLOR",
	LOGO = "LOGO",
	FAVICON = "FAVICON",
	ORGANIZATION_NAME = "ORGANIZATION_NAME",
}

const schema = "chronicle";
@Entity({
	name: "theme",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class Theme extends EthiopianDateTenantAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "uuid", name: "unit_id" })
	unitId: string;

	@ManyToOne(
		() => Unit,
		(unit) => unit.goal,
		{ nullable: true, onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "unit_id" })
	unit?: Unit;

	@Column({ type: "varchar" })
	type: EThemeType;

	@Column({ nullable: true })
	value: string;

	@Column({ nullable: true, type: "jsonb", name: "localize_value" })
	localizeValue: LocaleValidationDto;

	@Column({ type: "boolean", name: "is_active", default: true })
	isActive: boolean;

	@Column({ type: "jsonb", nullable: true })
	fileInfo: MinioFileOptions;

	@Column({ type: "boolean", nullable: false, default: false })
	uploadedSuccessfully: boolean;

	@Column({ type: "boolean", name: "is_current", default: false })
	isCurrent: boolean;
}
