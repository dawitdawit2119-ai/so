import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	OneToOne,
	JoinColumn,
} from "typeorm";
import { Unit } from "./unit.entity";
import { Audit } from "../../../modules/typeorm/audit.entity";

const schema = "iam";
@Entity({
	schema,
	name: "unit_global_configurations",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class GlobalUnitConfiguration extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "integer", nullable: true, name: "number_of_sub_units" })
	numberOfSubUnits: number;

	@Column({
		type: "integer",
		nullable: true,
		name: "number_of_employees_per_unit",
	})
	numberOfEmployeesPerUnit: number;

	@Column({ type: "uuid", name: "unit_id" })
	unitId: string;

	@OneToOne(
		() => Unit,
		(organization) => organization.globalConfiguration,
		{
			onDelete: "CASCADE",
		},
	)
	@JoinColumn({ name: "unit_id" })
	unit: Unit;
}
