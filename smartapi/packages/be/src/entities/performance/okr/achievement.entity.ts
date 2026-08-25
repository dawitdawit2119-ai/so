import { UserAudit } from "../../../modules/typeorm/user-audit.entity";
import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	ManyToOne,
	JoinColumn,
} from "typeorm";
import { EAchievementStatus } from "../../../utils/enums/performance/achievement.enum";
import { DetailTask } from "./detail-task.entity";
import { Expectation } from "./expectation.entity";
import { ExpectationAmendment } from "./expectation-amendment.entity";
import { AdditionalTask } from "./additional-task.entity";
import { EmployeePosition } from "../../iam/organization-structure/employee-position.entity";

const schema = "performance";

@Entity({
	schema,
	name: "achievement",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class Achievement extends UserAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "uuid", name: "detail_task_id", nullable: true })
	detailTaskId?: string;

	@ManyToOne(
		() => DetailTask,
		(detailTask) => detailTask.achievements,
		{ onDelete: "CASCADE", nullable: true },
	)
	@JoinColumn({ name: "detail_task_id" })
	detailTask?: DetailTask;

	@Column({ type: "uuid", name: "expectation_id", nullable: true })
	expectationId?: string;

	@ManyToOne(
		() => Expectation,
		(expectation) => expectation.achievements,
		{ onDelete: "CASCADE", nullable: true },
	)
	@JoinColumn({ name: "expectation_id" })
	expectation?: Expectation;

	@Column({ type: "uuid", name: "additional_task_id", nullable: true })
	additionalTaskId?: string;

	@ManyToOne(
		() => AdditionalTask,
		(additionalTask) => additionalTask.achievements,
		{ onDelete: "CASCADE", nullable: true },
	)
	@JoinColumn({ name: "additional_task_id" })
	additionalTask?: AdditionalTask;

	@Column({ type: "uuid", name: "employee_position_id" })
	employeePositionId: string;

	@ManyToOne(
		() => EmployeePosition,
		(employeePosition) => employeePosition.achievements,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "employee_position_id" })
	employeePosition?: EmployeePosition;

	@Column({
		type: "numeric",
		transformer: {
			to: (value: number) => value,
			from: (value: string | null) => (value ? Number(value) : 0),
		},
	})
	value: number;

	@Column({ type: "text", nullable: true })
	remark?: string;

	@Column({ type: "boolean", name: "task_transfer", default: false })
	taskTransfer: boolean;

	@Column({
		type: "numeric",
		name: "transfer_amount",
		transformer: {
			to: (value: number) => value,
			from: (value: string | null) => (value ? Number(value) : 0),
		},
		default: 0,
		precision: 10,
		scale: 2,
	})
	transferAmount: number;

	@Column({
		type: "varchar",
		default: EAchievementStatus.PENDING,
	})
	status: EAchievementStatus;

	@Column({ type: "uuid", name: "reviewed_by_id", nullable: true })
	reviewedById?: string;

	@ManyToOne(() => EmployeePosition, { onDelete: "SET NULL", nullable: true })
	@JoinColumn({ name: "reviewed_by_id" })
	reviewedBy?: EmployeePosition;

	@Column({ type: "timestamptz", name: "reviewed_at", nullable: true })
	reviewedAt?: Date;

	@Column({ type: "text", name: "rejection_remark", nullable: true })
	rejectionRemark?: string;

	/** Set when this achievement was posted under an approved amendment grant. */
	@Column({ type: "uuid", name: "amendment_id", nullable: true })
	amendmentId?: string;

	@ManyToOne(() => ExpectationAmendment, {
		onDelete: "SET NULL",
		nullable: true,
	})
	@JoinColumn({ name: "amendment_id" })
	amendment?: ExpectationAmendment;
}
