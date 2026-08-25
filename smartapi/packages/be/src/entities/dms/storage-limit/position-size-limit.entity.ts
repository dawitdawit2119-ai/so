import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	OneToMany,
	OneToOne,
	Unique,
} from "typeorm";
import { Position } from "../../iam/organization-structure/position.entity";
import { BaseSizeLimit } from "./base-size-limit.entity";
import { EmployeePositionSizeLimit } from "./employee-position-size-limit.entity";
import { UnitSizeLimit } from "./unit-size-limit.entity";

const schema = "dms";

@Entity({
	schema,
	name: "position_size_limits",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Unique(["positionId"])
export class PositionSizeLimit extends BaseSizeLimit {
	@Column({ name: "position_id" })
	positionId: string;

	@Column({ name: "unit_size_limit_id" })
	unitSizeLimitId: string;

	@OneToOne(
		() => Position,
		(p) => p.positionSizeLimit,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "position_id" })
	position?: Position;

	@ManyToOne(
		() => UnitSizeLimit,
		(unitSizeLimit) => unitSizeLimit.positionSizeLimits,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "unit_size_limit_id" })
	unitSizeLimit?: UnitSizeLimit;

	@OneToMany(
		() => EmployeePositionSizeLimit,
		(employeePositionSizeLimit) => employeePositionSizeLimit.positionSizeLimit,
	)
	employeePositionSizeLimits?: EmployeePositionSizeLimit[];
}
