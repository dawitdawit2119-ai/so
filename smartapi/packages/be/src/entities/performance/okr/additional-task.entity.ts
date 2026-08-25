import { UserAudit } from "../../../modules/typeorm/user-audit.entity";
import { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";
import { EPlanTimeframe } from "../../../utils/enums/performance/plan.enum";
import { NumericTransformer } from "../../../utils/transformer/numeric-transformer";
import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	OneToMany,
	PrimaryGeneratedColumn,
} from "typeorm";
import { PlanYear } from "../plan/plan-year.entity";
import { AdditionalTaskParticipant } from "./additional-task-participant.entity";
import { Achievement } from "./achievement.entity";

const schema = "performance";

@Entity({
	schema,
	name: "additional_task",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class AdditionalTask extends UserAudit {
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
		(planYear) => planYear.additionalTasks,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "plan_year_id" })
	planYear?: PlanYear;

	@Column({
		type: "numeric",
		transformer: NumericTransformer,
		default: 0,
		precision: 10,
		scale: 2,
	})
	weight: number;

	@Column({ type: "varchar", name: "time_span" })
	timeSpan: EPlanTimeframe;

	@OneToMany(
		() => AdditionalTaskParticipant,
		(participant) => participant.additionalTask,
		{ cascade: true },
	)
	additionalTaskParticipants: AdditionalTaskParticipant[];

	@OneToMany(
		() => Achievement,
		(achievement) => achievement.additionalTask,
	)
	achievements: Achievement[];
}
