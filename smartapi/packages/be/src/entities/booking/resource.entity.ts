import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	ManyToOne,
	OneToMany,
	CreateDateColumn,
	JoinColumn,
} from "typeorm";
import { Tenant } from "./tenant.entity";
import { Audit } from "../../modules/typeorm/audit.entity";
import { LocaleValidationDto } from "../../utils/dtos/locale-validation.dto";
import { ResourceType } from "./resource-types.entity";
import { ResourcePrice } from "./resource-price.entity";
import { Booking } from "./booking.entity";
import { ResourceDiscount } from "./resource-discount.entity";
import { ResourceImage } from "./resource-image.entity";
import { BookingSchedule } from "./booking-schedule.entity";

const schema = "booking";
@Entity({
	name: "resources",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class Resource extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ name: "name", type: "jsonb" })
	name: LocaleValidationDto;

	@Column({ type: "varchar", unique: true })
	key: string;

	@Column({ type: "int", nullable: true })
	capacity: number;

	@Column({ nullable: true, type: "jsonb" })
	description?: LocaleValidationDto;

	@Column({ type: "uuid", name: "resource_type_id" })
	resourceTypeId: string;

	@Column({ type: "uuid", name: "tenant_id" })
	tenantId: string;

	@Column({ type: "boolean", default: true, name: "is_available" })
	isAvailable: boolean;

	@OneToMany(
		() => ResourcePrice,
		(price) => price.resource,
	)
	prices: ResourcePrice[];

	@OneToMany(
		() => Booking,
		(booking) => booking.resource,
	)
	bookings: Booking[];

	@OneToMany(
		() => ResourceDiscount,
		(rd) => rd.resource,
	)
	resourceDiscounts: ResourceDiscount[];

	@OneToMany(
		() => BookingSchedule,
		(rd) => rd.resource,
	)
	bookingSchedules: BookingSchedule[];

	@OneToMany(
		() => ResourceImage,
		(image) => image.resource,
	)
	resourceImages: ResourceImage[];

	@ManyToOne(
		() => Tenant,
		(tenant) => tenant.resourceTypes,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "tenant_id" })
	tenant: Tenant;

	@ManyToOne(
		() => ResourceType,
		(resourceType) => resourceType.resources,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "resource_type_id" })
	resourceType: ResourceType;
}
