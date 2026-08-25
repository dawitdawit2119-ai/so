import { Column, Entity, JoinColumn, ManyToOne, Unique } from "typeorm";
import { EmployeePosition } from "../../iam/organization-structure/employee-position.entity";
import { BaseSizeLimit } from "./base-size-limit.entity";
import { PositionSizeLimit } from "./position-size-limit.entity";

const schema = "dms";

@Entity({
	schema,
	name: "employee_position_size_limits",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Unique(["employeePositionId"])
export class EmployeePositionSizeLimit extends BaseSizeLimit {
	@Column({ name: "employee_position_id" })
	employeePositionId: string;

	@Column({ name: "position_size_limit_id" })
	positionSizeLimitId: string;

	@ManyToOne(
		() => EmployeePosition,
		(e) => e.employeePositionSizeLimits,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "employee_position_id" })
	employeePosition?: EmployeePosition;

	@ManyToOne(
		() => PositionSizeLimit,
		(positionSizeLimit) => positionSizeLimit.employeePositionSizeLimits,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "position_size_limit_id" })
	positionSizeLimit?: PositionSizeLimit;
}
