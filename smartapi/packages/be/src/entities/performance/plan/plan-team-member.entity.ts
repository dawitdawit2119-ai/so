import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	ManyToOne,
	JoinColumn,
	Unique,
} from "typeorm";
import { EthiopianDateAudit } from "../../../modules/typeorm/audit.entity";
import { EmployeePosition } from "../../iam/organization-structure/employee-position.entity";
import { PlanTeam } from "./plan-team.entity";

const schema = "performance";

@Entity({
	schema,
	name: "plan_team_members",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Unique(["planTeamId", "employeePositionId"])
export class PlanTeamMember extends EthiopianDateAudit {
	@PrimaryGeneratedColumn("uuid")
	id?: string;

	@Column({ type: "uuid", name: "plan_team_id" })
	planTeamId: string;

	@ManyToOne(
		() => PlanTeam,
		(planTeam) => planTeam.planTeamMembers,
	)
	@JoinColumn({ name: "plan_team_id" })
	planTeam?: PlanTeam;

	@Column({ type: "uuid", name: "employee_position_id" })
	employeePositionId: string;

	@ManyToOne(
		() => EmployeePosition,
		(employeePosition) => employeePosition.planTeamMembers,
	)
	@JoinColumn({ name: "employee_position_id" })
	employeePosition?: EmployeePosition;

	@Column({ type: "boolean", default: true })
	isActive: boolean;
}
