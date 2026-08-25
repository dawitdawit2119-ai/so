import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	OneToMany,
	OneToOne,
	Unique,
} from "typeorm";
import { Unit } from "../../iam/organization-structure/unit.entity";
import { BaseSizeLimit } from "./base-size-limit.entity";
import { OrganizationSizeLimit } from "./organization-size-limit.entity";
import { PositionSizeLimit } from "./position-size-limit.entity";

const schema = "dms";

@Entity({
	schema,
	name: "unit_size_limits",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Unique(["unitId"])
export class UnitSizeLimit extends BaseSizeLimit {
	/** Optional per-file upload cap; unset units use the DMS default. */
	@Column({ name: "max_file_upload_bytes", type: "bigint", nullable: true })
	maxFileUploadBytes?: number | null;

	@Column({ name: "unit_id" })
	unitId: string;

	@Column({ name: "organization_size_limit_id" })
	organizationSizeLimitId: string;

	@OneToOne(
		() => Unit,
		(u) => u.unitSizeLimit,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "unit_id" })
	unit?: Unit;

	@ManyToOne(
		() => OrganizationSizeLimit,
		(orgSizeLimit) => orgSizeLimit.unitSizeLimits,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "organization_size_limit_id" })
	organizationSizeLimit?: OrganizationSizeLimit;

	@OneToMany(
		() => PositionSizeLimit,
		(positionSizeLimit) => positionSizeLimit.unitSizeLimit,
	)
	positionSizeLimits?: PositionSizeLimit[];
}
