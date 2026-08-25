import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	ManyToOne,
	JoinColumn,
	OneToMany,
	Unique,
} from "typeorm";
import { EthiopianDateAudit } from "../../../modules/typeorm/audit.entity";
import type { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";
import { Unit } from "../../iam/organization-structure/unit.entity";
import { ServiceCategory } from "./service-category.entity";
import { Queue } from "../queue/queue.entity";
import { PositionService } from "../plan/position-service.entity";
import { Execution } from "../queue/execution.entity";
import { Plan } from "../plan/plan.entity";
import { ETimeUnit } from "../../../utils/enums/performance/service.enum";
import { WorkingDay } from "../queue/working-date.entity";
import { EmployeePlan } from "../plan/employee-plan.entity";
import { Organization } from "../../iam/organization-structure/organization.entity";

const schema = "performance";

@Entity({
	schema,
	name: "services",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Unique(["slug", "organizationId"])
export class Service extends EthiopianDateAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ unique: true })
	slug: string;

	@Column({ unique: true, nullable: true })
	prefix: string;

	@Column({ type: "jsonb" })
	name: LocaleValidationDto;

	@Column({ type: "jsonb", nullable: true })
	description?: LocaleValidationDto;

	@Column({ type: "integer" })
	estimatedTime?: number;

	@Column({ type: "varchar" })
	estimatedTimeUnit?: ETimeUnit;

	@Column({ type: "uuid", name: "organization_id" })
	organizationId: string;

	@ManyToOne(
		() => Organization,
		(organization) => organization.services,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "organization_id" })
	organization?: Organization;

	@Column({ type: "uuid", name: "service_category_id", nullable: true })
	serviceCategoryId: string;

	@ManyToOne(
		() => ServiceCategory,
		(category) => category.services,
		{ onDelete: "CASCADE", nullable: true },
	)
	@JoinColumn({ name: "service_category_id" })
	category?: ServiceCategory;

	@OneToMany(
		() => Execution,
		(execution) => execution.service,
	)
	executions?: Execution[];

	@OneToMany(
		() => PositionService,
		(ps) => ps.service,
	)
	positionServices?: PositionService[];

	@OneToMany(
		() => Queue,
		(queue) => queue.service,
	)
	queues?: Queue[];

	@OneToMany(
		() => EmployeePlan,
		(ep) => ep.serviceId,
	)
	employeePlans?: EmployeePlan[];

	@ManyToOne(
		() => Service,
		(service) => service.subServices,
		{ onDelete: "CASCADE", nullable: true },
	)
	@JoinColumn({ name: "parent_service_id" })
	parentService?: Service;

	@Column({ type: "uuid", name: "parent_service_id", nullable: true })
	parentServiceId: string;

	@OneToMany(
		() => Service,
		(service) => service.parentService,
	)
	subServices?: Service[];
}
