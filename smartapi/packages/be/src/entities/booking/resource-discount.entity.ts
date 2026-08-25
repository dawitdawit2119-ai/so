import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	ManyToOne,
	CreateDateColumn,
	JoinColumn,
} from "typeorm";
import { Resource } from "./resource.entity";
import { DiscountPeriod } from "./discount-period.entity";
import { EDiscountType } from "../../utils/enums/booking/booking.enum";

const schema = "booking";
@Entity({
	name: "resource_discounts",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class ResourceDiscount {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@ManyToOne(
		() => Resource,
		(resource) => resource.resourceDiscounts,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "resource_id" })
	resource: Resource;

	@ManyToOne(
		() => DiscountPeriod,
		(dp) => dp.resourceDiscounts,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "discount_period_id" })
	discountPeriod: DiscountPeriod;

	@Column({ type: "uuid", name: "resource_id" })
	resourceId: string;

	@Column({ type: "uuid", name: "discount_period_id" })
	discountPeriodId: string;

	@Column({ type: "varchar" })
	discountType: EDiscountType;

	@Column("decimal", { precision: 10, scale: 2 })
	discountValue: number;
}
