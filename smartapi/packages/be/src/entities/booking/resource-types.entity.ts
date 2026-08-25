import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	OneToMany,
	CreateDateColumn,
	ManyToOne,
	JoinColumn,
} from "typeorm";
import { Resource } from "./resource.entity";
import { Tenant } from "./tenant.entity";
import { LocaleValidationDto } from "../../utils/dtos/locale-validation.dto";

const schema = "booking";
@Entity({
	name: "resource_types",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class ResourceType {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "jsonb", nullable: false })
	name: LocaleValidationDto;

	@Column({ type: "jsonb", nullable: false })
	description: LocaleValidationDto;

	@ManyToOne(
		() => Tenant,
		(tenant) => tenant.resourceTypes,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "tenant_id" })
	tenant: Tenant;

	@Column({ type: "uuid", name: "tenant_id" })
	tenantId: string;

	@OneToMany(
		() => Resource,
		(resource) => resource.resourceType,
	)
	resources: Resource[];
}
