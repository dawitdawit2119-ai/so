import { Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { Column } from "typeorm/decorator/columns/Column";
import { Audit } from "../../../modules/typeorm/audit.entity";
import { Unique } from "typeorm/decorator/Unique";
import { Permission } from "../user/permission.entity";
import { Position } from "./position.entity";

const schema = "iam";
@Entity({
	schema,
	name: "position_permissions",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Unique(["positionId", "permissionId"])
export class PositionPermission extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ name: "position_id", type: "uuid" })
	positionId: string;

	@ManyToOne(
		() => Position,
		(role) => role.positionPermission,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "position_id" })
	position: Position;

	@Column({ name: "permission_id", type: "uuid" })
	permissionId: string;

	@ManyToOne(
		() => Permission,
		(permission) => permission.positionPermissions,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "permission_id" })
	permission: Permission;
}
