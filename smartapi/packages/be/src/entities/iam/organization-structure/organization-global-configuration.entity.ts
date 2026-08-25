import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	OneToOne,
	JoinColumn,
} from "typeorm";
import { Audit } from "../../../modules/typeorm/audit.entity";
import { Organization } from "./organization.entity";

const schema = "iam";
@Entity({
	schema,
	name: "organization_global_configurations",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class GlobalOrganizationConfiguration extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "integer", nullable: true })
	numberOfSubOrganizations: number;

	@Column({ type: "integer", nullable: true })
	numberOfEmployeesPerOrganization: number;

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
