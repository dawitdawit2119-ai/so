import { Audit } from "../../modules/typeorm/audit.entity";
// import { LocaleValidationDto } from "../../utils/dtos/locale-validation.dto";
import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	OneToMany,
	ManyToOne,
	JoinColumn,
} from "typeorm";
import { ResourceDiscount } from "./resource-discount.entity";
import { BookingDiscount } from "./booking-discount.entity";
import { Tenant } from "./tenant.entity";
import { LocaleValidationDto } from "../../utils/dtos/locale-validation.dto";

const schema = "booking";
@Entity({
	name: "discount_periods",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class DiscountPeriod extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "jsonb" })
	name: LocaleValidationDto;

	@Column({ type: "varchar", unique: true })
	key: string;

	@Column({ type: "timestamptz" })
	startDate: Date;

	@Column({ type: "timestamptz", nullable: true })
	endDate: Date;

	@Column({ type: "jsonb" })
	localeStartDate: LocaleValidationDto;

	@Column({ type: "jsonb", nullable: true })
	localeEndDate: LocaleValidationDto;

	@Column({ nullable: true, type: "jsonb" })
	description?: LocaleValidationDto;

	@OneToMany(
		() => ResourceDiscount,
		(rd) => rd.discountPeriod,
	)
	resourceDiscounts: ResourceDiscount[];

	@OneToMany(
		() => BookingDiscount,
		(bd) => bd.discountPeriod,
	)
	bookingDiscounts: BookingDiscount[];

	@ManyToOne(
		() => Tenant,
		(tenant) => tenant.discountPeriods,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "tenant_id" })
	tenant: Tenant;

	@Column({ type: "uuid", name: "tenant_id" })
	tenantId: string;
}
