import type { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";

import { Column, Entity, PrimaryGeneratedColumn, OneToMany } from "typeorm";
import { Audit } from "../../../modules/typeorm/audit.entity";
import { Permission } from "./permission.entity";

const schema = "iam";
@Entity({
	schema,
	name: "application",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class Application extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id?: string;

	@Column({ type: "jsonb" })
	name: LocaleValidationDto;

	@Column({ unique: true })
	key: string;

	@OneToMany(
		() => Permission,
		(permission) => permission.application,
	)
	permissions?: Permission[];
}
