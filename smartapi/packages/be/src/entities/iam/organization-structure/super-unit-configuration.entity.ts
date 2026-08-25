import {
	Column,
	Entity,
	JoinColumn,
	OneToOne,
	PrimaryGeneratedColumn,
} from "typeorm";
import { Audit } from "../../../modules/typeorm/audit.entity";
import { Unit } from "./unit.entity";

const schema = "iam";

@Entity({
	schema,
	name: "super_unit_configurations",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class SuperUnitConfiguration extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({
		type: "boolean",
		default: false,
		name: "is_hr_approval_required",
	})
	isHrApprovalRequired: boolean;

	@Column({ type: "uuid", name: "unit_id" })
	unitId: string;

	@OneToOne(
		() => Unit,
		(unit) => unit.superUnitConfiguration,
		{
			onDelete: "CASCADE",
		},
	)
	@JoinColumn({ name: "unit_id" })
	unit: Unit;
}
