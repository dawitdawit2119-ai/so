import type { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";

import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { Organization } from "./organization.entity";
import { Audit } from "../../../modules/typeorm/audit.entity";
import { DefaultUnit } from "./default-unit.entity";

const schema = "iam";
@Entity({
	schema,
	name: "organization_types",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class OrganizationType extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id?: string;

	@Column({ type: "jsonb" })
	name: LocaleValidationDto;

	@Column({ unique: true })
	key: string;

	@OneToMany(
		() => Organization,
		(org) => org.type,
	)
	organizations?: Organization[];

	@OneToMany(
		() => DefaultUnit,
		(u) => u.organizationType,
		{ cascade: true, onDelete: "CASCADE" },
	)
	defaultUnits?: DefaultUnit[];
}
