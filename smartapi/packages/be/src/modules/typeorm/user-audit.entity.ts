import { EmployeePosition } from "../../entities/iam/organization-structure/employee-position.entity";
import { Column, ManyToOne, JoinColumn } from "typeorm";
import { EthiopianDateAudit } from "./audit.entity";

export abstract class UserAudit extends EthiopianDateAudit {
	@Column({ type: "uuid", name: "created_by_id", nullable: true })
	createdById?: string;

	@ManyToOne(() => EmployeePosition, { nullable: true })
	@JoinColumn({ name: "created_by_id" })
	createdBy?: EmployeePosition;

	@Column({ type: "uuid", name: "updated_by_id", nullable: true })
	updatedById?: string;

	@ManyToOne(() => EmployeePosition, { nullable: true })
	@JoinColumn({ name: "updated_by_id" })
	updatedBy?: EmployeePosition;
}
