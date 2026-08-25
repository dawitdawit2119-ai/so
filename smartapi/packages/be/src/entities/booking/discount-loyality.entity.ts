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
import { EDiscountAmountType } from "../../utils/enums/booking/booking.enum";
import { BookingGroupDiscount } from "./booking-group-discount.entity";

const schema = "booking";
@Entity({
	name: "discount_loyalties",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class DiscountLoyalty extends Audit {
	@PrimaryGeneratedColumn("uuid", { name: "id" })
	id: string;

	@Column({ type: "jsonb", name: "name" })
	name: LocaleValidationDto;

	@Column({ type: "varchar", unique: true, name: "key" })
	key: string;

	@Column({ type: "timestamptz", name: "start_date" })
	startDate: Date;

	@Column({ type: "timestamptz", nullable: true, name: "end_date" })
	endDate: Date;

	@Column({ type: "jsonb", name: "locale_start_date" })
	localeStartDate: LocaleValidationDto;

	@Column({ type: "jsonb", nullable: true, name: "locale_end_date" })
	localeEndDate: LocaleValidationDto;

	@Column({ nullable: true, type: "jsonb", name: "description" })
	description?: LocaleValidationDto;

	@Column({ type: "int", name: "loyalty_count" })
	loyaltyCount: number;

	@Column({ type: "int", name: "loyalty_validation_period", default: 12 })
	loyaltyValidationPeriod: number;

	@Column({ type: "float", name: "amount" })
	amount: number;

	@Column({ type: "varchar", length: 3, nullable: true, name: "currency" })
	currency: string;

	@Column({ type: "boolean", name: "is_active" })
	isActive: boolean;

	@Column({ type: "varchar", name: "discount_type" })
	discountType: EDiscountAmountType;

	@OneToMany(
		() => BookingGroupDiscount,
		(bd) => bd.discountLoyalty,
	)
	bookingDiscounts: BookingGroupDiscount[];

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
