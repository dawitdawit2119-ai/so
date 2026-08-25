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
import { MinioFileOptions } from "../../../modules/minio/minio.type";
import { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";
import { Unit } from "../../iam/organization-structure/unit.entity";

const schema = "chronicle";
@Entity({
	name: "goal",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class Goal extends EthiopianDateTenantAudit {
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

	@Column({ type: "jsonb", nullable: false })
	fileInfo: MinioFileOptions;

	@Column({ type: "boolean", nullable: false, default: false })
	uploadedSuccessfully: boolean;

	@Column({ type: "boolean", default: false })
	isCurrent: boolean;

	@Column({ type: "jsonb", name: "goal_title" })
	goalTitle: LocaleValidationDto;

	@Column({ type: "jsonb", name: "goal_description" })
	goalDescription: LocaleValidationDto;

	@Column({ type: "boolean", name: "is_active", default: true })
	isActive: boolean;
}
