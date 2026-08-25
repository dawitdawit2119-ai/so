import type { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";

import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { RolePermission } from "./role-permission.entity";
import { UserRole } from "./user-role.entity";
import { Audit } from "../../../modules/typeorm/audit.entity";

const schema = "iam";
@Entity({
	schema,
	name: "roles",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class Role extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id?: string;

	@Column({ type: "jsonb" })
	name: LocaleValidationDto;

	@Column({ unique: true })
	key: string;

	@OneToMany(
		() => UserRole,
		(userRole) => userRole.role,
	)
	userRoles?: UserRole[];

	@OneToMany(
		() => RolePermission,
		(rp) => rp.role,
	)
	rolePermissions?: RolePermission[];
}
