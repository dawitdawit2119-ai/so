import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	ManyToOne,
	OneToMany,
	JoinColumn,
	Unique,
} from "typeorm";
import { EthiopianDateAudit } from "../../../modules/typeorm/audit.entity";
import type { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";
import { Unit } from "../../iam/organization-structure/unit.entity";
import { Service } from "./service.entity";
import { Queue } from "../queue/queue.entity";
import { Organization } from "../../iam/organization-structure/organization.entity";

const schema = "performance";

@Entity({
	schema,
	name: "service_categories",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Unique(["slug", "organizationId"])
export class ServiceCategory extends EthiopianDateAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column()
	slug: string;

	@Column({ type: "jsonb" })
	name: LocaleValidationDto;

	@Column({ type: "jsonb", nullable: true })
	description?: LocaleValidationDto;

	@Column({ type: "uuid", name: "organization_id" })
	organizationId: string;

	@ManyToOne(
		() => Organization,
		(organization) => organization.serviceCategories,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "organization_id" })
	organization?: Organization;

	@OneToMany(
		() => Service,
		(service) => service.category,
	)
	services?: Service[];
}
