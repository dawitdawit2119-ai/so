import { TenantAudit } from "../../../modules/typeorm/audit.entity";
import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	OneToMany,
	PrimaryGeneratedColumn,
	Unique,
} from "typeorm";
import { Permission } from "../../iam/user/permission.entity";
import { MetabaseDashboardParameter } from "./metabase-dashboard-parameter.entity";
import { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";
import {
	EDashboardParams,
	ELocale,
} from "../../../utils/enums/metabase/metabase.enum";
const schema = "chronicle";

@Entity({
	schema,
	name: "metabase_dashboards",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Unique(["key", "locale"])
export class MetabaseDashboard extends TenantAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "jsonb", name: "name" })
	name: LocaleValidationDto;

	@Column({ type: "int", name: "metabase_dashboard_number" })
	metabaseDashboardNumber: number;

	@Column({ type: "text", name: "key", nullable: true })
	key: string;

	@Column({ type: "varchar", default: ELocale.AMHARIC })
	locale: ELocale;

	@Column({ type: "jsonb", name: "description", nullable: true })
	description: LocaleValidationDto;

	@Column({ type: "jsonb", nullable: true })
	params: EDashboardParams[];

	@Column({ name: "permission_id", type: "uuid", nullable: true })
	permissionId?: string;

	@ManyToOne(
		() => Permission,
		(permission) => permission.metabaseDashboards,
		{ onDelete: "CASCADE", nullable: true },
	)
	@JoinColumn({ name: "permission_id" })
	permission?: Permission;

	@OneToMany(
		() => MetabaseDashboardParameter,
		(md) => md.metabaseDashboard,
	)
	metabaseDashboardParameters?: MetabaseDashboardParameter[];
}
