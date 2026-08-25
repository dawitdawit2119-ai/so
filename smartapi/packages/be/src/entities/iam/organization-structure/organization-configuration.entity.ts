import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	OneToOne,
	JoinColumn,
} from "typeorm";
import { Unit } from "./unit.entity";
import { Audit } from "../../../modules/typeorm/audit.entity";
import { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";
import { PositionScopeToFetch } from "../../../utils/enums/iam/position-scope-to-fetch.enum";
import { Organization } from "./organization.entity";

const schema = "iam";
@Entity({
	schema,
	name: "organization_configurations",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class OrganizationConfiguration extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({
		type: "boolean",
		default: true,
		name: "can_start_receiving_record",
	})
	canStartReceivingRecord: boolean;

	@Column({
		type: "boolean",
		default: false,
		name: "can_create_branch_by_itself",
	})
	canCreateBranchByItself: boolean;

	@Column({
		type: "int",
		nullable: true,
		name: "maximum_number_of_units",
	})
	maximumNumberOfUnits: number;

	@Column({
		type: "boolean",
		default: false,
		name: "can_receive_complaint",
	})
	canReceiveComplaint: boolean;

	@Column({ type: "uuid", name: "organization_id" })
	organizationId: string;

	@OneToOne(
		() => Organization,
		(organization) => organization.configuration,
		{
			onDelete: "CASCADE",
		},
	)
	@JoinColumn({ name: "organization_id" })
	organization: Organization;
}
