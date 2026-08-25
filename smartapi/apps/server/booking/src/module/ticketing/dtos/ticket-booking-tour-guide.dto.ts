import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsNumber, IsString, IsUUID } from "class-validator";

export class CreateTicketBookingTourGuideDto {
	@ApiProperty({ format: "uuid", description: "Ticket Booking ID" })
	@IsNotEmpty()
	@IsUUID()
	ticketBookingId: string;

	@ApiProperty({ format: "uuid", description: "Ticket Tour Guide ID" })
	@IsNotEmpty()
	@IsUUID()
	ticketTourGuideId: string;
}

export class UpdateTicketBookingTourGuideDto {
	@ApiProperty({ format: "uuid", description: "Ticket Booking ID" })
	@IsNotEmpty()
	@IsUUID()
	ticketBookingId: string;

	@ApiProperty({ format: "uuid", description: "Ticket Tour Guide ID" })
	@IsNotEmpty()
	@IsUUID()
	ticketTourGuideId: string;
}

export class RateTicketBookingTourGuidDto {
	@ApiProperty({ description: "Rating" })
	@IsNotEmpty()
	@IsNumber()
	rating: number;

	@ApiProperty({ description: "Feedback" })
	@IsNotEmpty()
	@IsString()
	feedback: string;
}
