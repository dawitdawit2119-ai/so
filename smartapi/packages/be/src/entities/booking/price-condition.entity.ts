import { Audit } from "../../modules/typeorm/audit.entity";
import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	ManyToOne,
	CreateDateColumn,
	JoinColumn,
} from "typeorm";
import { ResourcePrice } from "./resource-price.entity";
import {
	EModifierType,
	EPriceConditionType,
} from "../../utils/enums/booking/booking.enum";

const schema = "booking";
@Entity({
	name: "price_conditions",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class PriceCondition extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@ManyToOne(
		() => ResourcePrice,
		(price) => price.conditions,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "resource_price_id" })
	price: ResourcePrice;

	@Column({ type: "uuid", name: "resource_price_id" })
	resourcePriceId: string;

	@Column({ type: "varchar", name: "condition_type" })
	conditionType: EPriceConditionType;

	@Column({ type: "varchar", name: "modifier_type" })
	modifierType: EModifierType;

	@Column("decimal", { precision: 10, scale: 2 })
	modifierValue: number;
}
