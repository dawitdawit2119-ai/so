import { UserAudit } from "../../../modules/typeorm/user-audit.entity";
import {
	Column,
	Entity,
	Index,
	JoinColumn,
	ManyToOne,
	OneToMany,
	PrimaryGeneratedColumn,
} from "typeorm";
import { EPlanTimeframe } from "../../../utils/enums/performance/plan.enum";
import { EExpectationAmendmentStatus } from "../../../utils/enums/performance/expectation-amendment.enum";
import { DetailTask } from "./detail-task.entity";
import { Achievement } from "./achievement.entity";
import { NumericTransformer } from "../../../utils/transformer/numeric-transformer";
import { DetailTaskParticipant } from "./detail-task-participant.entity";

const schema = "performance";

@Entity({
	schema,
	name: "expectation",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Index("IDX_expectation_detail_task_id", ["detailTaskId"])
@Index("IDX_expectation_participant_id", ["detailTaskParticipantId"])
@Index("IDX_expectation_timeframe_year_month", ["timeframe", "year", "month"])
export class Expectation extends UserAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "uuid", name: "detail_task_id" })
	detailTaskId: string;

	@ManyToOne(
		() => DetailTask,
		(detailTask) => detailTask.expectations,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "detail_task_id" })
	detailTask: DetailTask;

	@Column({ type: "uuid", name: "detail_task_participant_id" })
	detailTaskParticipantId: string;

	@ManyToOne(
		() => DetailTaskParticipant,
		(detailTaskParticipant) => detailTaskParticipant.expectations,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "detail_task_participant_id" })
	detailTaskParticipant: DetailTaskParticipant;

	@Column({ type: "uuid", name: "parent_id", nullable: true })
	parentId: string;

	@ManyToOne(
		() => Expectation,
		(expectation) => expectation.children,
		{ onDelete: "CASCADE", nullable: true },
	)
	@JoinColumn({ name: "parent_id" })
	parent: Expectation;

	@OneToMany(
		() => Expectation,
		(expectation) => expectation.parent,
	)
	children: Expectation[];

	@Column({ type: "varchar" })
	timeframe: EPlanTimeframe;

	@Column({ type: "integer" })
	year: number;

	@Column({ type: "integer", nullable: true })
	month: number;

	@Column({ type: "integer", nullable: true })
	week: number;

	@Column({ type: "integer", nullable: true })
	day: number;

	@Column({ type: "integer", nullable: true })
	numberOfWeek: number;

	@Column({ type: "timestamptz", name: "start_date" })
	startDate: Date;

	@Column({ name: "amharic_start_date" })
	amharicStartDate: string;

	@Column({ type: "timestamptz", name: "end_date" })
	endDate: Date;

	@Column({ name: "amharic_end_date" })
	amharicEndDate: string;

	@Column({
		type: "numeric",
		transformer: NumericTransformer,
		default: 0,
		precision: 10,
		scale: 2,
	})
	expectedValue: number;

	@Column({ name: "remark", nullable: false })
	remark?: string;

	@Column({ type: "text", name: "overachievement_remark", nullable: true })
	overachievementRemark?: string;

	@Column({
		type: "numeric",
		transformer: NumericTransformer,
		default: 0,
		precision: 10,
		scale: 2,
	})
	currentValue: number;

	@Column({
		type: "varchar",
		name: "amendment_status",
		default: EExpectationAmendmentStatus.NONE,
	})
	amendmentStatus: EExpectationAmendmentStatus;

	@OneToMany(
		() => Achievement,
		(achievement) => achievement.expectation,
	)
	achievements: Achievement[];
}
