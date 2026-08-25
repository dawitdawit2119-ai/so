import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	PrimaryGeneratedColumn,
} from "typeorm";
import { Audit } from "../../../modules/typeorm/audit.entity";
import {
	EEmployeePositionChangeStatus,
	EEmployeePositionChangeType,
} from "../../../utils/enums/statuses/employee-position-change-request.enum";
import { Employee } from "./employee.entity";
import { EmployeePosition } from "./employee-position.entity";
import { Organization } from "./organization.entity";
import { Position } from "./position.entity";
import { Unit } from "./unit.entity";
import { User } from "../user/user.entity";

const schema = "iam";

@Entity({
	schema,
	name: "employee_position_change_requests",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class EmployeePositionChangeRequest extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "varchar" })
	type: EEmployeePositionChangeType;

	@Column({ type: "varchar", default: EEmployeePositionChangeStatus.PENDING })
	status: EEmployeePositionChangeStatus;

	@Column({ name: "employee_id" })
	employeeId: string;

	@ManyToOne(() => Employee)
	@JoinColumn({ name: "employee_id" })
	employee?: Employee;

	@Column({ name: "from_position_id", nullable: true })
	fromPositionId?: string;

	@ManyToOne(() => Position)
	@JoinColumn({ name: "from_position_id" })
	fromPosition?: Position;

	@Column({ name: "to_position_id", nullable: true })
	toPositionId?: string;

	@ManyToOne(() => Position)
	@JoinColumn({ name: "to_position_id" })
	toPosition?: Position;

	@Column({ name: "from_employee_position_id", nullable: true })
	fromEmployeePositionId?: string;

	@ManyToOne(() => EmployeePosition)
	@JoinColumn({ name: "from_employee_position_id" })
	fromEmployeePosition?: EmployeePosition;

	@Column({ name: "unit_id" })
	unitId: string;

	@ManyToOne(() => Unit)
	@JoinColumn({ name: "unit_id" })
	unit?: Unit;

	@Column({ name: "organization_id" })
	organizationId: string;

	@ManyToOne(() => Organization)
	@JoinColumn({ name: "organization_id" })
	organization?: Organization;

	@Column({ name: "requested_by_user_id" })
	requestedByUserId: string;

	@ManyToOne(() => User)
	@JoinColumn({ name: "requested_by_user_id" })
	requestedBy?: User;

	@Column({ name: "reviewed_by_user_id", nullable: true })
	reviewedByUserId?: string;

	@ManyToOne(() => User)
	@JoinColumn({ name: "reviewed_by_user_id" })
	reviewedBy?: User;

	@Column({ name: "request_reason", type: "text", nullable: true })
	requestReason?: string;

	@Column({ name: "review_comment", type: "text", nullable: true })
	reviewComment?: string;

	@Column({ name: "reviewed_at", type: "timestamptz", nullable: true })
	reviewedAt?: Date;

	@Column({ name: "amharic_reviewed_at", type: "text", nullable: true })
	amharicReviewedAt?: string;

	@Column({ name: "resulting_employee_position_id", nullable: true })
	resultingEmployeePositionId?: string;

	@ManyToOne(() => EmployeePosition)
	@JoinColumn({ name: "resulting_employee_position_id" })
	resultingEmployeePosition?: EmployeePosition;

	@Column({ type: "jsonb", nullable: true })
	metadata?: Record<string, unknown>;
}
