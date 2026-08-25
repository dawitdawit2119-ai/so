import {
	Column,
	Entity,
	ManyToOne,
	OneToMany,
	OneToOne,
	PrimaryGeneratedColumn,
} from "typeorm";
import { JoinColumn } from "typeorm/decorator/relations/JoinColumn";
import { OrganizationType } from "./organization-type.entity";
import { Unit } from "./unit.entity";
import { Position } from "./position.entity";
import { Employee } from "./employee.entity";
import { SoftDeleteAudit } from "../../../modules/typeorm/audit.entity";
import { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";
import { EOrganizationStatus } from "../../../utils/enums/statuses/orgnization-status.enum";
import { UserRole } from "../user/user-role.entity";
import { OrganizationConfiguration } from "./organization-configuration.entity";
import { GlobalOrganizationConfiguration } from "./organization-global-configuration.entity";
import { PlanYear } from "../../performance/plan/plan-year.entity";
import { Service } from "../../performance/service/service.entity";
import { ServiceCategory } from "../../performance/service/service-category.entity";
import { PositionTypeConfiguration } from "./position-type-configuration.entity";
import { Document } from "../../dms/document/document.entity";
import { Folder } from "../../dms/document/folder.entity";
import { RetentionRule } from "../../dms/retention.entity";
import { OrganizationSizeLimit } from "../../dms/storage-limit/organization-size-limit.entity";
import { OrganizationSetting } from "./organization-setting.entity";

const schema = "iam";
@Entity({
	schema,
	name: "organizations",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class Organization extends SoftDeleteAudit {
	@PrimaryGeneratedColumn("uuid")
	id?: string;

	@Column({ type: "jsonb" })
	name: LocaleValidationDto;

	@Column({ unique: true })
	key: string;

	@Column({ name: "is_super_admin", type: "boolean", default: false })
	isSuperAdmin?: boolean;

	@Column({
		name: "is_government_organization",
		type: "boolean",
		default: true,
	})
	isGovernmentOrganization?: boolean;

	@Column({ name: "status", default: EOrganizationStatus.ACTIVE })
	status: EOrganizationStatus;

	@Column({ nullable: true, name: "parent_id", type: "uuid" })
	parentId?: string;

	@ManyToOne(
		() => Organization,
		(org) => org.branches,
		{ nullable: true },
	)
	@JoinColumn({ name: "parent_id" })
	parent?: Organization;

	@OneToMany(
		() => Organization,
		(org) => org.parent,
	)
	branches?: Organization[];

	@Column({ nullable: true, name: "organization_type_id" })
	organizationTypeId?: string;

	@ManyToOne(
		() => OrganizationType,
		(type) => type.organizations,
		{ cascade: true },
	)
	@JoinColumn({ name: "organization_type_id" })
	type?: OrganizationType;

	@OneToMany(
		() => Unit,
		(unit) => unit.organization,
		{ cascade: true, onDelete: "CASCADE" },
	)
	units?: Unit[];

	@OneToMany(
		() => Position,
		(unit) => unit.organization,
	)
	positions?: Position[];

	@OneToMany(
		() => Employee,
		(unit) => unit.organization,
		{
			cascade: true,
		},
	)
	employees?: Employee[];

	@OneToOne(
		() => OrganizationConfiguration,
		(unit) => unit.organization,
		{
			cascade: true,
		},
	)
	configuration?: OrganizationConfiguration;

	@OneToOne(
		() => GlobalOrganizationConfiguration,
		(unit) => unit.organization,
		{
			cascade: true,
		},
	)
	globalConfiguration?: GlobalOrganizationConfiguration;

	@OneToMany(
		() => UserRole,
		(unit) => unit.organization,
		{
			cascade: true,
		},
	)
	userRoles?: UserRole[];

	@OneToMany(
		() => PlanYear,
		(py) => py.organization,
		{
			cascade: true,
		},
	)
	planYears?: PlanYear[];

	@OneToMany(
		() => Service,
		(config) => config.organization,
		{
			cascade: true,
		},
	)
	services?: Service[];

	@OneToMany(
		() => ServiceCategory,
		(config) => config.organization,
		{
			cascade: true,
		},
	)
	serviceCategories?: ServiceCategory[];

	@OneToMany(
		() => PositionTypeConfiguration,
		(config) => config.organization,
		{
			cascade: true,
		},
	)
	positionTypeConfigurations?: PositionTypeConfiguration[];

	@OneToMany(
		() => Document,
		(document) => document.organization,
	)
	documents?: Document[];

	@OneToMany(
		() => Folder,
		(folder) => folder.organization,
	)
	folders?: Folder[];

	@OneToMany(
		() => RetentionRule,
		(retentionRule) => retentionRule.organization,
	)
	retentionRules?: RetentionRule[];

	@OneToOne(
		() => OrganizationSizeLimit,
		(sizeLimit) => sizeLimit.organization,
	)
	organizationSizeLimit?: OrganizationSizeLimit;

	@OneToMany(
		() => OrganizationSetting,
		(setting) => setting.organization,
	)
	settings?: OrganizationSetting[];
}
