import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	ManyToOne,
	JoinColumn,
	Unique,
} from "typeorm";
import { EthiopianDateAudit } from "../../../modules/typeorm/audit.entity";
import { PositionType } from "./position-type.entity";
import { EPlanTimeframe } from "../../../utils/enums/performance/plan.enum";
import { Organization } from "./organization.entity";

const schema = "iam";

@Entity({
	schema,
	name: "position_type_configuration",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Unique(["organizationId", "positionTypeId", "timeframe"])
export class PositionTypeConfiguration extends EthiopianDateAudit {
	@PrimaryGeneratedColumn("uuid")
	id?: string;

	@Column({
		type: "boolean",
		default: true,
		name: "can_receive_record",
	})
	canReceiveRecord: boolean;

	@Column({
		type: "boolean",
		default: true,
		name: "can_assign_record",
	})
	canAssignRecord: boolean;

	@Column({ name: "organization_id", nullable: true })
	organizationId?: string;

	@ManyToOne(
		() => Organization,
		(org) => org.positionTypeConfigurations,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "organization_id" })
	organization?: Organization;

	@Column({ type: "uuid", name: "position_type_id" })
	positionTypeId?: string;

	@ManyToOne(
		() => PositionType,
		(position) => position.positionTypeConfigurations,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "position_type_id" })
	positionType?: PositionType;

	@Column({ type: "varchar", default: EPlanTimeframe.YEARLY })
	timeframe?: EPlanTimeframe;
}
