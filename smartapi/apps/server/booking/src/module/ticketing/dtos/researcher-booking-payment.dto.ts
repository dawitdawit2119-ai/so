import { ApiProperty } from "@nestjs/swagger";
import { IsUUID, IsOptional, IsNumber, IsString } from "class-validator";

export class CreateResearcherBookingPaymentDto {
	@ApiProperty({ description: "Booking ID" })
	@IsUUID()
	bookingId: string;
}

export class UpdateResearcherBookingPaymentDto {
	@ApiProperty({ description: "Booking ID" })
	@IsUUID()
	bookingId: string;
}
