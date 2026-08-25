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
import { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";
import { Unit } from "../../iam/organization-structure/unit.entity";

const schema = "chronicle";
@Entity({
	name: "vision",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class Vision extends EthiopianDateTenantAudit {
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

	@Column({ type: "jsonb", nullable: true, name: "vision_title" })
	visionTitle: LocaleValidationDto;

	@Column({ type: "jsonb", name: "vision_description" })
	visionDescription: LocaleValidationDto;

	@Column({ type: "boolean", name: "is_active", default: true })
	isActive: boolean;
}
