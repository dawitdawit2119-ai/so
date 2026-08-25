import { UserAudit } from "../../../modules/typeorm/user-audit.entity";
import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	OneToMany,
	PrimaryGeneratedColumn,
} from "typeorm";
import { MajorTask } from "./major-task.entity";
import { DetailTaskParticipant } from "./detail-task-participant.entity";
import { Expectation } from "./expectation.entity";
import { EDetailTaskMeasuredBy } from "../../../utils/enums/performance/detail-task.enum";
import { Achievement } from "./achievement.entity";
import { OkrReport } from "./okr-report.entity";
import { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";
import { OkrReportDetail } from "./okr-report-detail.entity";
import { NumericTransformer } from "../../../utils/transformer/numeric-transformer";
import { Subtask } from "./subtask.entity";

const schema = "performance";

@Entity({
	schema,
	name: "detail_task",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class DetailTask extends UserAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "jsonb" })
	name: LocaleValidationDto;

	@Column({ type: "jsonb", nullable: true })
	description?: LocaleValidationDto;

	@Column({ type: "uuid", name: "major_task_id" })
	majorTaskId: string;

	@ManyToOne(
		() => MajorTask,
		(majorTask) => majorTask.detailTasks,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "major_task_id" })
	majorTask: MajorTask;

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

	@Column({ type: "varchar" })
	measuredBy: EDetailTaskMeasuredBy;

	@OneToMany(
		() => DetailTaskParticipant,
		(detailTaskParticipant) => detailTaskParticipant.detailTask,
		{
			cascade: true,
		},
	)
	detailTaskParticipants: DetailTaskParticipant[];

	@OneToMany(
		() => Subtask,
		(subTask) => subTask.detailTask,
		{
			cascade: true,
		},
	)
	subTasks: Subtask[];

	@OneToMany(
		() => Expectation,
		(expectation) => expectation.detailTask,
	)
	expectations: Expectation[];

	@OneToMany(
		() => Achievement,
		(achievement) => achievement.detailTask,
	)
	achievements: Achievement[];

	@OneToMany(
		() => OkrReportDetail,
		(okrReportDetail) => okrReportDetail.detailTask,
	)
	okrReportDetails: OkrReportDetail[];
}
