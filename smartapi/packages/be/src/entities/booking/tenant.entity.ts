import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	OneToMany,
	CreateDateColumn,
} from "typeorm";
import { LocaleValidationDto } from "../../utils/dtos/locale-validation.dto";
import { Audit } from "../../modules/typeorm/audit.entity";
import { ResourceType } from "./resource-types.entity";
import { Resource } from "./resource.entity";
import { Booking } from "./booking.entity";
import { DiscountSpecial } from "./discount-special.entity";
import { DiscountLoyalty } from "./discount-loyality.entity";
import { DiscountBulk } from "./discount-bulk.entity";

const schema = "booking";

@Entity({
	name: "tenants",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class Tenant extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "jsonb" })
	name: LocaleValidationDto;

	@Column({ type: "varchar", unique: true })
	key: string;

	@Column({ type: "jsonb", nullable: true })
	description?: LocaleValidationDto;

	@Column({ type: "jsonb", nullable: true })
	contactInfo?: any;

	@Column({ type: "jsonb", nullable: true })
	address?: any;

	@OneToMany(
		() => Resource,
		(resource) => resource.tenant,
	)
	resources?: Resource[];

	@OneToMany(
		() => ResourceType,
		(resourceType) => resourceType.tenant,
	)
	resourceTypes?: ResourceType[];

	@OneToMany(
		() => ResourceType,
		(resourceType) => resourceType.tenant,
	)
	discountPeriods?: ResourceType[];

	@OneToMany(
		() => DiscountBulk,
		(DiscountBulk) => DiscountBulk.tenant,
	)
	discountBulks?: DiscountBulk[];

	@OneToMany(
		() => DiscountSpecial,
		(DiscountSpecial) => DiscountSpecial.tenant,
	)
	discountLoyalties?: DiscountLoyalty[];

	@OneToMany(
		() => DiscountSpecial,
		(DiscountSpecial) => DiscountSpecial.tenant,
	)
	discountSpecials?: DiscountSpecial[];

	@OneToMany(
		() => ResourceType,
		(resourceType) => resourceType.tenant,
	)
	paymentTypes?: ResourceType[];

	@OneToMany(
		() => Booking,
		(resourceType) => resourceType.tenant,
	)
	bookings?: Booking[];
}
