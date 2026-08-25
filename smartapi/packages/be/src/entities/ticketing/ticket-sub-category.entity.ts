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
import { TicketPricing } from "./ticket-pricing.entity";
import { TicketBookingVisitor } from "./ticket-booking-visitor.entity";

const schema = "booking";

@Entity({
	name: "ticket_sub_categories",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class TicketSubCategory extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@ManyToOne(
		() => TicketCategory,
		(ticketCategory) => ticketCategory.ticketSubCategories,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "ticket_category_id" })
	ticketCategory: TicketCategory;

	@Column({ type: "uuid", name: "ticket_category_id" })
	ticketCategoryId: string;

	@Column({ type: "jsonb", name: "name" })
	name: LocaleValidationDto;

	@OneToMany(
		() => TicketPricing,
		(ticketPricing) => ticketPricing.ticketSubCategory,
	)
	ticketPricings: TicketPricing[];

	@OneToMany(
		() => TicketBookingVisitor,
		(ticketBookingVisitor) => ticketBookingVisitor.ticketSubCategory,
	)
	ticketBookingVisitors: TicketBookingVisitor[];
}
