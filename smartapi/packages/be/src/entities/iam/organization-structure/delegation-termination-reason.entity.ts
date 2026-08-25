import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	OneToOne,
	PrimaryGeneratedColumn,
} from "typeorm";
import { EmployeePosition } from "./employee-position.entity";
import { Audit } from "../../../modules/typeorm/audit.entity";

const schema = "iam";
@Entity({
	schema,
	name: "delegation_termination_reasons",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class DelegationTerminationReason extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ name: "employee_position_id" })
	employeePositionId: string;

	@OneToOne(
		() => EmployeePosition,
		(ep) => ep.terminationReason,
	)
	@JoinColumn({ name: "employee_position_id" })
	employeePosition: EmployeePosition;

	@Column({ name: "terminated_at", type: "timestamptz" })
	terminatedAt: Date;

	@Column({ name: "comment", type: "text", nullable: true })
	comment?: string;

	@Column({ name: "terminator_employee_position_id", nullable: true })
	terminatorEmployeePositionId: string;

	@ManyToOne(
		() => EmployeePosition,
		(ep) => ep.delegationTermiator,
	)
	@JoinColumn({ name: "terminator_employee_position_id" })
	terminatorEmployeePosition: EmployeePosition;
}
