import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	ManyToOne,
	JoinColumn,
	OneToMany,
} from "typeorm";
import { EthiopianDateAudit } from "../../../modules/typeorm/audit.entity";
import type { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";
import { Position } from "../../iam/organization-structure/position.entity";
import { EmployeePosition } from "../../iam/organization-structure/employee-position.entity";
import { PlanTeamMember } from "./plan-team-member.entity";
import { Plan } from "./plan.entity";

const schema = "performance";

@Entity({
	schema,
	name: "plan_teams",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class PlanTeam extends EthiopianDateAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "jsonb" })
	name: LocaleValidationDto;

	@Column({ type: "jsonb", nullable: true })
	description: LocaleValidationDto;

	@Column({ type: "uuid", name: "team_leader_id" })
	teamLeaderId: string;

	@ManyToOne(
		() => EmployeePosition,
		(employeePosition) => employeePosition.teamLeader,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "team_leader_id" })
	teamLeader?: EmployeePosition;

	@Column({ type: "uuid", name: "position_id" })
	positionId: string;

	@ManyToOne(
		() => Position,
		(position) => position.planTeams,
	)
	@JoinColumn({ name: "position_id" })
	position?: Position;

	@OneToMany(
		() => PlanTeamMember,
		(planTeamMember) => planTeamMember.planTeam,
	)
	planTeamMembers?: PlanTeamMember[];

	@OneToMany(
		() => Plan,
		(plan) => plan.planTeam,
	)
	plans?: Plan[];
}
