import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm";
import { Audit } from "../../modules/typeorm/audit.entity";
import { LocaleValidationDto } from "../../utils/dtos/locale-validation.dto";
import { TicketSubCategory } from "./ticket-sub-category.entity";
import { TicketPricing } from "./ticket-pricing.entity";
import { TicketBookingVisitor } from "./ticket-booking-visitor.entity";

const schema = "booking";

@Entity({
	name: "ticket_categories",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class TicketCategory extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "jsonb", name: "name" })
	name: LocaleValidationDto;

	@OneToMany(
		() => TicketSubCategory,
		(ticketSubCategory) => ticketSubCategory.ticketCategory,
	)
	ticketSubCategories: TicketSubCategory[];

	@OneToMany(
		() => TicketBookingVisitor,
		(ticketBookingVisitor) => ticketBookingVisitor.ticketCategory,
	)
	ticketBookingVisitors: TicketBookingVisitor[];

	@OneToMany(
		() => TicketPricing,
		(ticketPricing) => ticketPricing.ticketCategory,
	)
	ticketPricings: TicketPricing[];
}
