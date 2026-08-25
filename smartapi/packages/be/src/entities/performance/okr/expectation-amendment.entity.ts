import { UserAudit } from "../../../modules/typeorm/user-audit.entity";
import {
	Column,
	Entity,
	Index,
	JoinColumn,
	ManyToOne,
	PrimaryGeneratedColumn,
} from "typeorm";
import { EAmendmentRequestStatus } from "../../../utils/enums/performance/expectation-amendment.enum";
import { Expectation } from "./expectation.entity";
import { EmployeePosition } from "../../iam/organization-structure/employee-position.entity";

const schema = "performance";

@Entity({
	schema,
	name: "expectation_amendment",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Index("IDX_expectation_amendment_expectation_id", ["expectationId"])
@Index("IDX_expectation_amendment_employee_position_id", ["employeePositionId"])
@Index("IDX_expectation_amendment_status", ["status"])
export class ExpectationAmendment extends UserAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "uuid", name: "expectation_id" })
	expectationId: string;

	@ManyToOne(() => Expectation, { onDelete: "CASCADE" })
	@JoinColumn({ name: "expectation_id" })
	expectation?: Expectation;

	@Column({ type: "uuid", name: "employee_position_id" })
	employeePositionId: string;

	@ManyToOne(() => EmployeePosition, { onDelete: "CASCADE" })
	@JoinColumn({ name: "employee_position_id" })
	employeePosition?: EmployeePosition;

	@Column({ type: "text" })
	reason: string;

	@Column({
		type: "varchar",
		default: EAmendmentRequestStatus.PENDING,
	})
	status: EAmendmentRequestStatus;

	@Column({ type: "timestamptz", name: "expires_at", nullable: true })
	expiresAt?: Date;

	@Column({ type: "uuid", name: "reviewed_by_id", nullable: true })
	reviewedById?: string;

	@ManyToOne(() => EmployeePosition, { onDelete: "SET NULL", nullable: true })
	@JoinColumn({ name: "reviewed_by_id" })
	reviewedBy?: EmployeePosition;

	@Column({ type: "timestamptz", name: "reviewed_at", nullable: true })
	reviewedAt?: Date;

	@Column({ type: "text", name: "rejection_remark", nullable: true })
	rejectionRemark?: string;
}
