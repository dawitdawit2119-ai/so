import { UserAudit } from "../../../modules/typeorm/user-audit.entity";
import { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";
import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	OneToMany,
	PrimaryGeneratedColumn,
} from "typeorm";
import { Goal } from "./goal.entity";
import { MajorTaskParticipant } from "./major-task-participant.entity";
import { DetailTask } from "./detail-task.entity";
import { NumericTransformer } from "../../../utils/transformer/numeric-transformer";

const schema = "performance";

@Entity({
	schema,
	name: "major_task",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class MajorTask extends UserAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "jsonb" })
	name: LocaleValidationDto;

	@Column({ type: "jsonb", nullable: true })
	description?: LocaleValidationDto;

	@Column({ type: "uuid", name: "goal_id" })
	goalId: string;

	@ManyToOne(
		() => Goal,
		(goal) => goal.majorTasks,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "goal_id" })
	goal: Goal;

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

	@Column({
		type: "numeric",
		transformer: NumericTransformer,
		default: 0,
		precision: 10,
		scale: 2,
	})
	weightFromPlanYear: number;

	@Column({
		type: "numeric",
		transformer: NumericTransformer,
		default: 0,
		precision: 10,
		scale: 2,
	})
	currentWeightFromPlanYear: number;

	@OneToMany(
		() => MajorTaskParticipant,
		(majorTaskParticipant) => majorTaskParticipant.majorTask,
		{ cascade: true },
	)
	majorTaskParticipants: MajorTaskParticipant[];

	@OneToMany(
		() => DetailTask,
		(detailTask) => detailTask.majorTask,
	)
	detailTasks: DetailTask[];
}
