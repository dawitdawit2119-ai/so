import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	ManyToOne,
	JoinColumn,
	OneToMany,
} from "typeorm";
import { Audit } from "../../modules/typeorm/audit.entity";
import { LocaleValidationDto } from "../../utils/dtos/locale-validation.dto";
import { TicketCategory } from "./ticket-category.entity";
import { TicketSubCategory } from "./ticket-sub-category.entity";
import { TicketBookingVisitorPayment } from "./ticket-booking-visitor-payment.entity";

const schema = "booking";

@Entity({
	name: "ticket_pricings",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class TicketPricing extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@ManyToOne(
		() => TicketCategory,
		(ticketCategory) => ticketCategory.ticketPricings,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "ticket_category_id" })
	ticketCategory: TicketCategory;

	@Column({ type: "uuid", name: "ticket_category_id" })
	ticketCategoryId: string;

	@ManyToOne(
		() => TicketSubCategory,
		(ticketSubCategory) => ticketSubCategory.ticketPricings,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "ticket_sub_category_id" })
	ticketSubCategory: TicketSubCategory;

	@Column({ type: "uuid", name: "ticket_sub_category_id" })
	ticketSubCategoryId: string;

	@Column({ type: "jsonb", name: "name" })
	name: LocaleValidationDto;

	@OneToMany(
		() => TicketBookingVisitorPayment,
		(ticketBookingVisitorPayment) => ticketBookingVisitorPayment.ticketPricing,
	)
	ticketBookingVisitorPayments: TicketBookingVisitorPayment[];

	@Column({
		type: "numeric",
		name: "price",
		transformer: {
			to: (value: number) => value,
			from: (value: string | null) => (value ? Number(value) : 0),
		},
	})
	price: number;
}
