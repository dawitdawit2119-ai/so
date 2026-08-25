import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	OneToMany,
	OneToOne,
	Unique,
} from "typeorm";
import { Organization } from "../../iam/organization-structure/organization.entity";
import { BaseSizeLimit } from "./base-size-limit.entity";
import { UnitSizeLimit } from "./unit-size-limit.entity";

const schema = "dms";

@Entity({
	schema,
	name: "organization_size_limits",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Unique(["organizationId"])
export class OrganizationSizeLimit extends BaseSizeLimit {
	@Column({ name: "organization_id" })
	organizationId: string;

	@OneToOne(
		() => Organization,
		(o) => o.organizationSizeLimit,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "organization_id" })
	organization?: Organization;

	@OneToMany(
		() => UnitSizeLimit,
		(unitSizeLimit) => unitSizeLimit.organizationSizeLimit,
	)
	unitSizeLimits?: UnitSizeLimit[];
}
