import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	OneToMany,
	ManyToOne,
	JoinColumn,
	Index,
} from "typeorm";
import { EthiopianDateAudit } from "../../../modules/typeorm/audit.entity";
import type { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";
import { EmployeePlan } from "./employee-plan.entity";
import { Position } from "../../iam/organization-structure/position.entity";
import { EmployeePosition } from "../../iam/organization-structure/employee-position.entity";
import {
	EPlanFor,
	EPlanStatus,
	EPlanTimeframe,
	EPlanType,
} from "../../../utils/enums/performance/plan.enum";
import { PlanYear } from "./plan-year.entity";
import { PlanTeam } from "./plan-team.entity";
import { Chat } from "../../chronicle/chat/chat.entity";
import { Unit } from "../../iam/organization-structure/unit.entity";

const schema = "performance";

@Index(
	"IDX_plan_year_unique",
	["parentPlanId", "positionId", "employeePositionId", "planTeamId", "year"],
	{
		unique: true,
		where: `"timeframe" = 'yearly'`,
	},
)
@Index(
	"IDX_plan_quarterly_unique",
	[
		"parentPlanId",
		"positionId",
		"employeePositionId",
		"planTeamId",
		"year",
		"quarter",
	],
	{
		unique: true,
		where: `"timeframe" = 'quarterly'`,
	},
)
@Index(
	"IDX_plan_monthly_unique",
	[
		"parentPlanId",
		"positionId",
		"employeePositionId",
		"planTeamId",
		"year",
		"quarter",
		"month",
	],
	{
		unique: true,
		where: `"timeframe" = 'monthly'`,
	},
)

@Entity({
	schema,
	name: "plans",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class Plan extends EthiopianDateAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "uuid", name: "plan_year_id" })
	planYearId: string;

	@ManyToOne(
		() => PlanYear,
		(planYear) => planYear.plans,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "plan_year_id" })
	planYear?: PlanYear;

	@Column({ type: "jsonb" })
	name: LocaleValidationDto;

	@Column({ type: "jsonb", nullable: true })
	description?: LocaleValidationDto;

	@Column({ type: "int", nullable: true })
	year: number;

	@Column({ type: "int", nullable: true })
	quarter: number;

	@Column({ type: "int", nullable: true })
	month: number;

	@Column({ type: "int", nullable: true })
	week: number;

	@Column({ type: "int", nullable: true })
	day: number;

	@Column({
		type: "numeric",
		nullable: true,
		transformer: {
			to: (value: number) => value,
			from: (value: string | null) => (value ? Number(value) : 0),
		},
	})
	weight: number;

	@Column({
		type: "numeric",
		nullable: true,
		transformer: {
			to: (value: number) => value,
			from: (value: string | null) => (value ? Number(value) : 0),
		},
		name: "current_weight",
		default: 0,
	})
	currentWeight: number;

	@Column({
		type: "numeric",
		nullable: true,
		transformer: {
			to: (value: number) => value,
			from: (value: string | null) => (value ? Number(value) : 0),
		},
	})
	initialGoal: number;

	@Column({
		type: "numeric",
		nullable: true,
		transformer: {
			to: (value: number) => value,
			from: (value: string | null) => (value ? Number(value) : 0),
		},
	})
	expectedGoal: number;

	@Column({ type: "varchar", default: EPlanType.NUMBER, name: "plan_type" })
	planType: EPlanType;

	@Column({ type: "varchar", default: EPlanFor.POSITION, name: "plan_for" })
	planFor: EPlanFor;

	@Column({ type: "uuid", name: "position_id", nullable: true })
	positionId: string;

	@ManyToOne(
		() => Position,
		(position) => position.plans,
		{ onDelete: "CASCADE", nullable: true },
	)
	@JoinColumn({ name: "position_id" })
	position?: Position;

	@Column({ type: "uuid", name: "unit_id" })
	unitId: string;

	@ManyToOne(
		() => Unit,
		(unit) => unit.plans,
		{
			onDelete: "CASCADE",
		},
	)
	@JoinColumn({ name: "unit_id" })
	unit?: Unit;

	@Column({ type: "uuid", name: "plan_team_id", nullable: true })
	planTeamId: string;

	@ManyToOne(
		() => PlanTeam,
		(planTeam) => planTeam.plans,
		{ onDelete: "CASCADE", nullable: true },
	)
	@JoinColumn({ name: "plan_team_id" })
	planTeam?: PlanTeam;

	@Column({ type: "uuid", name: "employee_position_id", nullable: true })
	employeePositionId: string;

	@ManyToOne(
		() => EmployeePosition,
		(employeePosition) => employeePosition.assignedPlans,
		{ onDelete: "CASCADE", nullable: true },
	)
	@JoinColumn({ name: "employee_position_id" })
	employeePosition?: EmployeePosition;

	@Column({ type: "varchar", default: EPlanStatus.DRAFT })
	status: EPlanStatus;

	@Column({ type: "timestamptz", name: "sent_date", nullable: true })
	sentDate: Date;

	@Column({ name: "amharic_sent_date", nullable: true })
	amharicSentDate: string;

	@Column({ type: "uuid", name: "created_by_id", nullable: true })
	createdById: string;

	@ManyToOne(
		() => EmployeePosition,
		(ep) => ep.plans,
		{ onDelete: "CASCADE", nullable: true },
	)
	@JoinColumn({ name: "created_by_id" })
	createdBy?: EmployeePosition;

	@Column({ type: "timestamptz", name: "accepted_date", nullable: true })
	acceptedDate: Date;

	@Column({ name: "amharic_accepted_date", nullable: true })
	amharicAcceptedDate: string;

	@Column({ type: "uuid", name: "accepted_by_id", nullable: true })
	acceptedById: string;

	@ManyToOne(
		() => EmployeePosition,
		(ep) => ep.plans,
		{ onDelete: "CASCADE", nullable: true },
	)
	@JoinColumn({ name: "accepted_by_id" })
	acceptedBy?: EmployeePosition;

	@Column({ type: "varchar", default: EPlanTimeframe.YEARLY })
	timeframe: EPlanTimeframe;

	@Column({ type: "timestamptz", name: "start_date" })
	startDate: Date;

	@Column({ name: "amharic_start_date" })
	amharicStartDate: string;

	@Column({ type: "timestamptz", name: "end_date" })
	endDate: Date;

	@Column({ name: "amharic_end_date" })
	amharicEndDate: string;

	@Column({ type: "timestamptz", name: "approved_date", nullable: true })
	approvedDate: Date;

	@Column({ name: "amharic_approved_date", nullable: true })
	amharicApprovedDate: string;

	@Column({ type: "uuid", name: "approved_by_id", nullable: true })
	approvedById: string;

	@ManyToOne(
		() => EmployeePosition,
		(ep) => ep.approvedPlans,
		{ onDelete: "CASCADE", nullable: true },
	)
	@JoinColumn({ name: "approved_by_id" })
	approvedBy?: EmployeePosition;

	@ManyToOne(
		() => Plan,
		(plan) => plan.subPlans,
		{ onDelete: "CASCADE", nullable: true },
	)
	@JoinColumn({ name: "parent_plan_id" })
	parentPlan?: Plan;

	@Column({ type: "uuid", name: "parent_plan_id", nullable: true })
	parentPlanId: string;

	@OneToMany(
		() => Plan,
		(plan) => plan.parentPlan,
	)
	subPlans?: Plan[];

	@OneToMany(
		() => EmployeePlan,
		(ep) => ep.plan,
	)
	employeePlans?: EmployeePlan[];

	@OneToMany(
		() => Chat,
		(chat) => chat.plan,
	)
	chats?: Chat[];
}
