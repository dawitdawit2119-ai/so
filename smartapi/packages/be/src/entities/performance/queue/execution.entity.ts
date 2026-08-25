import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	ManyToOne,
	JoinColumn,
	OneToMany,
} from "typeorm";
import { EthiopianDateAudit } from "../../../modules/typeorm/audit.entity";
import { Queue } from "./queue.entity";
import { EmployeePlan } from "../plan/employee-plan.entity";
import { Feedback } from "./feedback.entity";
import { Service } from "../service/service.entity";
import { EPlanType } from "../../../utils/enums/performance/plan.enum";
import { EExecutionStatus } from "../../../utils/enums/performance/execution.enum";
import { EmployeePosition } from "../../iam/organization-structure/employee-position.entity";

const schema = "performance";

@Entity({
	schema,
	name: "executions",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class Execution extends EthiopianDateAudit {
	@PrimaryGeneratedColumn("uuid")
	id?: string;

	@Column({
		type: "varchar",
		name: "status",
		default: EExecutionStatus.CALLED,
	})
	status: EExecutionStatus;

	@Column({ type: "uuid", name: "queue_id", nullable: true })
	queueId?: string;

	@ManyToOne(
		() => Queue,
		(queue) => queue.executions,
		{ onDelete: "CASCADE", nullable: true },
	)
	@JoinColumn({ name: "queue_id" })
	queue?: Queue;

	@Column({ type: "uuid", name: "employee_position_id" })
	employeePositionId: string;

	@ManyToOne(
		() => EmployeePosition,
		(employeePosition) => employeePosition.executions,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "employee_position_id" })
	employeePosition?: EmployeePosition;

	@Column({ type: "uuid", name: "parent_execution_id", nullable: true })
	parentExecutionId?: string;

	@ManyToOne(
		() => Execution,
		(execution) => execution.childExecutions,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "parent_execution_id" })
	parentExecution?: Execution;

	@OneToMany(
		() => Execution,
		(execution) => execution.parentExecution,
	)
	childExecutions?: Execution[];

	@Column({ type: "uuid", name: "employee_plan_id" })
	employeePlanId: string;

	@ManyToOne(
		() => EmployeePlan,
		(ep) => ep.executions,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "employee_plan_id" })
	employeePlan?: EmployeePlan;

	@Column({ type: "uuid", name: "service_id" })
	serviceId: string;

	@ManyToOne(
		() => Service,
		(ep) => ep.executions,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "service_id" })
	service?: Service;

	@Column({ type: "timestamptz", name: "start_date" })
	startDate: string | Date;

	@Column({ type: "varchar", name: "amharic_start_date", nullable: true })
	amharicStartDate?: string;

	@Column({ type: "timestamptz", name: "end_date", nullable: true })
	endDate?: string | Date;

	@Column({ type: "varchar", name: "amharic_end_date", nullable: true })
	amharicEndDate?: string;

	@OneToMany(
		() => Feedback,
		(feedback) => feedback.execution,
	)
	feedbacks?: Feedback[];

	@Column({
		type: "numeric",
		transformer: {
			to: (value: number) => value,
			from: (value: string | null) => (value ? Number(value) : 0),
		},
		name: "quantity",
	})
	quantity: number;

	@Column({ type: "varchar", default: EPlanType.NUMBER, name: "plan_type" })
	planType: EPlanType;

	@Column({ type: "timestamptz", nullable: true, name: "called_at" })
	calledAt?: Date;

	@Column({ type: "varchar", name: "amharic_called_at", nullable: true })
	amharicCalledAt?: string;

	@Column({ type: "timestamptz", nullable: true, name: "started_at" })
	startedAt?: Date;

	@Column({ type: "varchar", name: "amharic_started_at", nullable: true })
	amharicStartedAt?: string;

	@Column({ type: "timestamptz", nullable: true, name: "stopped_at" })
	stoppedAt?: Date;

	@Column({ type: "varchar", name: "amharic_stopped_at", nullable: true })
	amharicStoppedAt?: string;

	@Column({ type: "timestamptz", nullable: true, name: "ended_at" })
	endedAt?: Date;

	@Column({ type: "varchar", name: "amharic_ended_at", nullable: true })
	amharicEndedAt?: string;
}
