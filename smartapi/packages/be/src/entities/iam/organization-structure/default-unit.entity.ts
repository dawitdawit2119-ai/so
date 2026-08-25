import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	OneToMany,
	PrimaryGeneratedColumn,
	Unique,
} from "typeorm";
import { Audit } from "../../../modules/typeorm/audit.entity";
import { Organization } from "./organization.entity";
import { OrganizationType } from "./organization-type.entity";
import { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";
import { DefaultPosition } from "./default-position.entity";

const schema = "iam";
@Entity({
	schema,
	name: "default_units",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Unique(["key", "organizationTypeId"])
export class DefaultUnit extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id?: string;

	@Column({ type: "text", nullable: false })
	key: string;

	@Column({ type: "jsonb", nullable: false })
	name: LocaleValidationDto;

	@Column({ type: "text", nullable: false })
	description: string;

	@Column({ name: "organization_type_id", nullable: true })
	organizationTypeId?: string;

	@ManyToOne(
		() => OrganizationType,
		(organization) => organization.defaultUnits,
	)
	@JoinColumn({ name: "organization_type_id" })
	organizationType?: OrganizationType;

	@OneToMany(
		() => DefaultPosition,
		(defaultPosition) => defaultPosition.defaultUnit,
		{ cascade: true, onDelete: "CASCADE" },
	)
	defaultPositions?: DefaultPosition[];
}
