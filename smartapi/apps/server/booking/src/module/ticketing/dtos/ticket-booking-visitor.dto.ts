import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsUUID } from "class-validator";
import { CreateTicketVisitorDto } from "./ticket-visitor.dto";

export class CreateTicketBookingVisitorDto {
	@ApiProperty({ format: "uuid", description: "Ticket Booking ID" })
	@IsNotEmpty()
	@IsUUID()
	ticketBookingId: string;

	@ApiProperty({ format: "uuid", description: "Ticket Visitor ID" })
	@IsNotEmpty()
	@IsUUID()
	ticketVisitorId: string;

	@ApiProperty({ format: "uuid", description: "Ticket Category ID" })
	@IsNotEmpty()
	@IsUUID()
	ticketCategoryId: string;

	@ApiProperty({ format: "uuid", description: "Ticket Sub Category ID" })
	@IsNotEmpty()
	@IsUUID()
	ticketSubCategoryId: string;
}

export class CreateTicketVisitorForBookingDto extends CreateTicketVisitorDto {
	@ApiProperty({ format: "uuid", description: "Ticket Category ID" })
	@IsNotEmpty()
	@IsUUID()
	ticketCategoryId: string;

	@ApiProperty({ format: "uuid", description: "Ticket Sub Category ID" })
	@IsNotEmpty()
	@IsUUID()
	ticketSubCategoryId: string;
}

export class UpdateTicketBookingVisitorDto {
	@ApiProperty({ format: "uuid", description: "Ticket Booking ID" })
	@IsNotEmpty()
	@IsUUID()
	ticketBookingId: string;

	@ApiProperty({ format: "uuid", description: "Ticket Visitor ID" })
	@IsNotEmpty()
	@IsUUID()
	ticketVisitorId: string;

	@ApiProperty({ format: "uuid", description: "Ticket Category ID" })
	@IsNotEmpty()
	@IsUUID()
	ticketCategoryId: string;

	@ApiProperty({ format: "uuid", description: "Ticket Sub Category ID" })
	@IsNotEmpty()
	@IsUUID()
	ticketSubCategoryId: string;
}
