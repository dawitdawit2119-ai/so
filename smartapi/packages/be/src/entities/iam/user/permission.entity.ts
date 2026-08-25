import type { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";

import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	OneToMany,
	PrimaryGeneratedColumn,
} from "typeorm";
import { RolePermission } from "./role-permission.entity";
import { PositionPermission } from "../organization-structure/position-permission.entity";
import { Audit } from "../../../modules/typeorm/audit.entity";
import { PositionTypePermission } from "../organization-structure/position-type-permission.entity";
import { MetabaseDashboard } from "../../chronicle/metabase/metabase-dashboard.entity";
import { Application } from "./application.entity";
import { EApplicationKey } from "../../../utils/enums/seed.enum";

const schema = "iam";
@Entity({
	schema,
	name: "permissions",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class Permission extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id?: string;

	@Column({ name: "name", type: "jsonb" })
	name: LocaleValidationDto;

	@Column({ unique: true })
	key: string;

	applicationKey?: EApplicationKey;

	@Column({ type: "uuid", name: "application_id", nullable: true })
	applicationId?: string;

	@ManyToOne(
		() => Application,
		(app) => app.permissions,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "application_id" })
	application?: Application;

	@OneToMany(
		() => RolePermission,
		(rp) => rp.permission,
	)
	rolePermissions?: RolePermission[];

	@OneToMany(
		() => MetabaseDashboard,
		(md) => md.permission,
	)
	metabaseDashboards?: MetabaseDashboard[];

	@OneToMany(
		() => PositionPermission,
		(rp) => rp.permission,
	)
	positionPermissions?: PositionPermission[];

	@OneToMany(
		() => PositionTypePermission,
		(ptp) => ptp.permission,
	)
	positionTypePermissions?: PositionTypePermission[];
}
