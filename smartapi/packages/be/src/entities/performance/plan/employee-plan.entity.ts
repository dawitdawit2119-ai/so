import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	ManyToOne,
	JoinColumn,
	OneToMany,
	Unique,
	Index,
} from "typeorm";
import { EthiopianDateAudit } from "../../../modules/typeorm/audit.entity";
import { EmployeePosition } from "../../iam/organization-structure/employee-position.entity";
import { PositionService } from "./position-service.entity";
import { Plan } from "./plan.entity";
import { Execution } from "../queue/execution.entity";
import {
	EPlanTimeframe,
	EPlanType,
} from "../../../utils/enums/performance/plan.enum";
import { Service } from "../service/service.entity";
import { Chat } from "../../chronicle/chat/chat.entity";
import { Unit } from "../../iam/organization-structure/unit.entity";

const schema = "performance";

@Entity({
	schema,
	name: "employee_plans",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Index(
	"IDX_employee_plan_weekly_unique",
	["employeePositionId", "serviceId", "planId", "year", "month", "week"],
	{
		unique: true,
		where: `"timeframe" = 'weekly'`,
	},
)
@Index(
	"IDX_employee_plan_monthly_unique",
	["employeePositionId", "serviceId", "planId", "year", "month"],
	{
		unique: true,
		where: `"timeframe" = 'monthly'`,
	},
)
@Index(
	"IDX_employee_plan_yearly_unique",
	["employeePositionId", "serviceId", "planId", "year"],
	{
		unique: true,
		where: `"timeframe" = 'yearly'`,
	},
)
export class EmployeePlan extends EthiopianDateAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "timestamptz", name: "start_date" })
	startDate: Date;

	@Column({ name: "amharic_start_date" })
	amharicStartDate: string;

	@Column({ type: "timestamptz", name: "end_date" })
	endDate: Date;

	@Column({ name: "amharic_end_date" })
	amharicEndDate: string;

	@Column({ type: "uuid", name: "employee_position_id" })
	employeePositionId: string;

	@ManyToOne(
		() => EmployeePosition,
		(ep) => ep.employeePlans,
		{
			onDelete: "CASCADE",
		},
	)
	@JoinColumn({ name: "employee_position_id" })
	employeePosition?: EmployeePosition;

	@Column({ type: "uuid", name: "service_id" })
	serviceId: string;

	@ManyToOne(
		() => Service,
		(ps) => ps.employeePlans,
		{
			onDelete: "CASCADE",
		},
	)
	@JoinColumn({ name: "service_id" })
	service?: Service;

	@Column({ type: "uuid", name: "plan_id" })
	planId: string;

	@ManyToOne(
		() => Plan,
		(plan) => plan.employeePlans,
		{
			onDelete: "CASCADE",
		},
	)
	@JoinColumn({ name: "plan_id" })
	plan?: Plan;

	@OneToMany(
		() => Execution,
		(execution) => execution.employeePlan,
	)
	executions?: Execution[];

	@Column({
		type: "numeric",
		transformer: {
			to: (value: number) => value,
			from: (value: string | null) => (value ? Number(value) : 0),
		},
		name: "expected_quantity",
	})
	expectedQuantity: number;

	@Column({
		type: "numeric",
		transformer: {
			to: (value: number) => value,
			from: (value: string | null) => (value ? Number(value) : 0),
		},
		name: "current_quantity",
		default: 0,
	})
	currentQuantity: number;

	@Column({ type: "varchar", default: EPlanType.NUMBER, name: "plan_type" })
	planType: EPlanType;

	@Column({ type: "varchar", default: EPlanTimeframe.WEEKLY })
	timeframe: EPlanTimeframe;

	@Column({ type: "int", nullable: true })
	year: number;

	@Column({ type: "int", nullable: true })
	month: number;

	@Column({ type: "int", nullable: true })
	week: number;

	@Column({ type: "int", nullable: true, name: "number_of_week" })
	numberOfWeek: number;

	@ManyToOne(
		() => EmployeePlan,
		(employeePlan) => employeePlan.subEmployeePlans,
		{ onDelete: "CASCADE", nullable: true },
	)
	@JoinColumn({ name: "parent_employee_plan_id" })
	parentEmployeePlan?: EmployeePlan;

	@Column({ type: "uuid", name: "parent_employee_plan_id", nullable: true })
	parentEmployeePlanId: string;

	@Column({ type: "uuid", name: "unit_id" })
	unitId: string;

	@ManyToOne(
		() => Unit,
		(unit) => unit.employeePlans,
		{
			onDelete: "CASCADE",
		},
	)
	@JoinColumn({ name: "unit_id" })
	unit?: Unit;

	@OneToMany(
		() => EmployeePlan,
		(ep) => ep.parentEmployeePlan,
	)
	subEmployeePlans?: EmployeePlan[];

	@OneToMany(
		() => Chat,
		(chat) => chat.employeePlan,
	)
	chats?: Chat[];
}
