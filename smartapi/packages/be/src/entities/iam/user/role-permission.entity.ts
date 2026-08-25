import { Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { Column } from "typeorm/decorator/columns/Column";
import { Permission } from "./permission.entity";
import { Role } from "./role.entity";
import { Unique } from "typeorm/decorator/Unique";
import { Audit } from "../../../modules/typeorm/audit.entity";

const schema = "iam";
@Entity({
	schema,
	name: "role_permissions",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Unique(["roleId", "permissionId"])
export class RolePermission extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: number;

	@Column({ name: "role_id", type: "uuid" })
	roleId?: string;

	@ManyToOne(
		() => Role,
		(role) => role.rolePermissions,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "role_id" })
	role?: Role;

	@Column({ name: "permission_id", type: "uuid" })
	permissionId?: string;

	@ManyToOne(
		() => Permission,
		(permission) => permission.rolePermissions,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "permission_id" })
	permission?: Permission;
}
