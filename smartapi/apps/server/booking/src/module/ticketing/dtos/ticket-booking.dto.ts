import { ApiProperty } from "@nestjs/swagger";
import {
	IsDate,
	IsDateString,
	IsNotEmpty,
	IsString,
	MinDate,
	ValidateNested,
} from "class-validator";
import { ETicketBookingSource } from "@/so/utils/enums/ticketing/ticketing.enum";
import { CreateTicketVisitorForBookingDto } from "./ticket-booking-visitor.dto";
import { Type } from "class-transformer";

export class CreateTicketBookingDto {
	@ApiProperty({ type: "string", description: "Name" })
	@IsNotEmpty()
	name: string;

	@ApiProperty({ description: "Visit At", format: "date-time" })
	@Type(() => Date)
	@IsDate()
	@MinDate(new Date(), { message: "visitAt cannot be in the past" })
	visitAt: Date;

	@ApiProperty({
		enum: ETicketBookingSource,
		description: "Source",
	})
	@IsNotEmpty()
	source: ETicketBookingSource;

	@ApiProperty({ type: "string", description: "Proxy Name" })
	@IsNotEmpty()
	proxyName: string;

	@ApiProperty({ type: "string", description: "Proxy Address" })
	@IsNotEmpty()
	proxyAddress: string;

	@ApiProperty({ type: () => [CreateTicketVisitorForBookingDto] })
	@ValidateNested({ each: true })
	@Type(() => CreateTicketVisitorForBookingDto)
	@IsNotEmpty()
	ticketBookingVisitors: CreateTicketVisitorForBookingDto[];
}

export class UpdateTicketBookingDto {
	@ApiProperty({ type: "string", description: "Name" })
	@IsNotEmpty()
	name: string;

	@ApiProperty({ description: "Visit At", format: "date-time" })
	@IsString()
	@IsDateString()
	@MinDate(new Date(), { message: "visitAt cannot be in the past" })
	visitAt: string;

	@ApiProperty({
		enum: ETicketBookingSource,
		description: "Source",
	})
	@IsNotEmpty()
	source: ETicketBookingSource;

	@ApiProperty({ type: "string", description: "Proxy Name" })
	@IsNotEmpty()
	proxyName: string;

	@ApiProperty({ type: "string", description: "Proxy Address" })
	@IsNotEmpty()
	proxyAddress: string;
}

export class TicketBookingAccessNumberDto {
	@ApiProperty({
		description: "A valid Access Number",
	})
	@IsString()
	@IsNotEmpty()
	accessNumber: string;
}
