import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	ManyToOne,
	OneToMany,
	CreateDateColumn,
	JoinColumn,
	Unique,
} from "typeorm";
import { Resource } from "./resource.entity";
import { PriceCondition } from "./price-condition.entity";
import { Audit } from "../../modules/typeorm/audit.entity";

const schema = "booking";
@Entity({
	name: "resource_prices",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Unique(["resourceId", "version"])
export class ResourcePrice extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@ManyToOne(
		() => Resource,
		(resource) => resource.prices,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "resource_id" })
	resource: Resource;

	@Column({ type: "uuid", name: "resource_id" })
	resourceId: string;

	@Column("decimal", { precision: 10, scale: 2 })
	basePrice: number;

	@Column({ type: "varchar" })
	currency: string;

	@Column({ type: "timestamptz", nullable: true })
	startDate: string;

	@Column({ type: "timestamptz", nullable: true })
	endDate?: string;

	@Column({ type: "boolean", default: true })
	isLatest: boolean;

	@Column({ type: "int", default: 1 })
	version: number;

	@OneToMany(
		() => PriceCondition,
		(condition) => condition.price,
	)
	conditions: PriceCondition[];
}
