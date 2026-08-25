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
	name: "discount_bulks",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class DiscountBulk extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "jsonb" })
	name: LocaleValidationDto;

	@Column({ type: "varchar", unique: true })
	key: string;

	@Column({ type: "timestamptz", name: "start_date" })
	startDate: Date;

	@Column({ type: "timestamptz", nullable: true, name: "end_date" })
	endDate: Date;

	@Column({ type: "jsonb", name: "locale_start_date" })
	localeStartDate: LocaleValidationDto;

	@Column({ type: "jsonb", nullable: true, name: "locale_end_date" })
	localeEndDate: LocaleValidationDto;

	@Column({ nullable: true, type: "jsonb" })
	description?: LocaleValidationDto;

	@Column({ type: "int", name: "bulk_count" })
	bulkCount: number;

	@Column({ type: "float" })
	amount: number;

	@Column({ type: "varchar", length: 3, nullable: true })
	currency: string;

	@Column({ type: "varchar", name: "discount_type" })
	discountType: EDiscountAmountType;

	@Column({ type: "boolean", default: true, name: "is_active" })
	isActive: boolean;

	@OneToMany(
		() => BookingGroupDiscount,
		(bd) => bd.discountBulk,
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
