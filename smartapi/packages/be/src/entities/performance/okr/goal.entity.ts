import { UserAudit } from "../../../modules/typeorm/user-audit.entity";
import { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";
import {
	Column,
	Entity,
	Index,
	JoinColumn,
	ManyToOne,
	OneToMany,
	PrimaryGeneratedColumn,
} from "typeorm";
import { PlanYear } from "../plan/plan-year.entity";
import { Position } from "../../iam/organization-structure/position.entity";
import { GoalParticipant } from "./goal-participant.entity";
import { MajorTask } from "./major-task.entity";
import { NumericTransformer } from "../../../utils/transformer/numeric-transformer";

const schema = "performance";

@Entity({
	schema,
	name: "goal",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Index("IDX_goal_plan_year_position", ["planYearId", "positionId"])
export class Goal extends UserAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "jsonb" })
	name: LocaleValidationDto;

	@Column({ type: "jsonb", nullable: true })
	description?: LocaleValidationDto;

	@Column({ type: "uuid", name: "plan_year_id" })
	planYearId: string;

	@ManyToOne(
		() => PlanYear,
		(planYear) => planYear.goals,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "plan_year_id" })
	planYear?: PlanYear;

	@Column({ type: "uuid", name: "position_id" })
	positionId: string;

	@ManyToOne(
		() => Position,
		(position) => position.goals,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "position_id" })
	position?: Position;

	@Column({
		type: "numeric",
		transformer: NumericTransformer,
		default: 0,
		precision: 10,
		scale: 2,
	})
	weight: number;

	@Column({
		type: "numeric",
		transformer: NumericTransformer,
		default: 0,
		precision: 10,
		scale: 2,
	})
	currentWeight: number;

	@OneToMany(
		() => GoalParticipant,
		(goalParticipant) => goalParticipant.goal,
	)
	goalParticipants?: GoalParticipant[];

	@OneToMany(
		() => MajorTask,
		(majorTask) => majorTask.goal,
	)
	majorTasks: MajorTask[];
}
