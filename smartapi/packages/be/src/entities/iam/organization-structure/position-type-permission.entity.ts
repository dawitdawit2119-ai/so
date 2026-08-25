import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	ManyToOne,
	Unique,
	JoinColumn,
} from "typeorm";
import { PositionType } from "./position-type.entity";
import { Permission } from "../user/permission.entity";
import { Audit } from "../../../modules/typeorm/audit.entity";

const schema = "iam";
@Entity({
	schema,
	name: "position_type_permissions",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Unique(["positionTypeId", "permissionId"])
export class PositionTypePermission extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "uuid", name: "position_type_id" })
	positionTypeId: string;

	@Column({ type: "uuid", name: "permission_id" })
	permissionId: string;

	@ManyToOne(
		() => PositionType,
		(pt) => pt.positionTypePermissions,
		{
			onDelete: "CASCADE",
		},
	)
	@JoinColumn({ name: "position_type_id" })
	positionType: PositionType;

	@ManyToOne(
		() => Permission,
		(perm) => perm.positionTypePermissions,
	)
	@JoinColumn({ name: "permission_id" })
	permission: Permission;
}
