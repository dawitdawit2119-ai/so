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
	name: "link",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class Link extends EthiopianDateTenantAudit {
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

	@Column({ type: "jsonb", nullable: true, name: "label" })
	label: LocaleValidationDto;

	@Column({ type: "jsonb", name: "description", nullable: true })
	description: LocaleValidationDto;

	@Column()
	link: string;

	@Column({ type: "boolean", name: "is_active", default: true })
	isActive: boolean;
}
