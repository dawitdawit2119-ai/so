import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	Unique,
	PrimaryGeneratedColumn,
} from "typeorm";
import { Role } from "./role.entity";
import { User } from "./user.entity";
import { Audit } from "../../../modules/typeorm/audit.entity";
import { Organization } from "../organization-structure/organization.entity";
import { Unit } from "../organization-structure/unit.entity";

const schema = "iam";
@Entity({
	schema,
	name: "user_roles",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Unique(["userId", "roleId"])
export class UserRole extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id?: string;

	@Column({ name: "user_id", type: "uuid" })
	userId?: string;

	@ManyToOne(
		() => User,
		(user) => user.userRoles,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "user_id" })
	user?: User;

	@Column({ name: "role_id", type: "uuid" })
	roleId: string;

	@ManyToOne(
		() => Role,
		(role) => role.userRoles,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "role_id" })
	role?: Role;

	@Column({ name: "organization_id", type: "uuid", nullable: true })
	organizationId?: string;

	@ManyToOne(
		() => Organization,
		(organization) => organization.userRoles,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "organization_id" })
	organization?: Organization;

	@Column({ name: "unit_id", type: "uuid", nullable: true })
	unitId: string;

	@ManyToOne(
		() => Unit,
		(unit) => unit.userRoles,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "unit_id" })
	unit?: Unit;
}
