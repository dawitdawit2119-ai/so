import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	OneToMany,
	ManyToOne,
	JoinColumn,
	Unique,
} from "typeorm";
import { EthiopianDateAudit } from "../../../modules/typeorm/audit.entity";
import { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";
import { Plan } from "./plan.entity";
import { Organization } from "../../iam/organization-structure/organization.entity";
import { AdditionalTask } from "../okr/additional-task.entity";
import { Goal } from "../okr/goal.entity";
import { OkrReport } from "../okr/okr-report.entity";

const schema = "performance";

@Entity({
	schema,
	name: "plan_year",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Unique(["year", "organizationId"])
export class PlanYear extends EthiopianDateAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "integer" })
	year: number;

	@Column({ type: "jsonb" })
	name: LocaleValidationDto;

	@Column({ type: "jsonb", nullable: true })
	description?: LocaleValidationDto;

	@Column({ type: "timestamptz", name: "start_date" })
	startDate: Date;

	@Column({ name: "amharic_start_date" })
	amharicStartDate: string;

	@Column({ type: "timestamptz", name: "end_date" })
	endDate: Date;

	@Column({ name: "amharic_end_date" })
	amharicEndDate: string;

	@Column({ type: "uuid", name: "organization_id" })
	organizationId: string;

	@ManyToOne(
		() => Organization,
		(o) => o.planYears,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "organization_id" })
	organization?: Organization;

	@OneToMany(
		() => Plan,
		(plan) => plan.planYear,
	)
	plans?: Plan[];

	@OneToMany(
		() => Goal,
		(goal) => goal.planYear,
	)
	goals?: Goal[];

	@OneToMany(
		() => AdditionalTask,
		(additionalTask) => additionalTask.planYear,
	)
	additionalTasks?: AdditionalTask[];

	@OneToMany(
		() => OkrReport,
		(report) => report.planYear,
	)
	okrReports?: OkrReport[];
}
