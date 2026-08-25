import { ApiProperty } from "@nestjs/swagger";
import { IsUUID, IsNumber, IsString } from "class-validator";

export class CreateResearcherBookingAssetPaymentDto {
	@ApiProperty({ description: "Booking Payment ID" })
	@IsUUID()
	bookingPaymentId: string;

	@ApiProperty({ description: "Booking Asset ID" })
	@IsUUID()
	bookingAssetId: string;

	@ApiProperty({ description: "Pricing ID" })
	@IsUUID()
	pricingId: string;

	@ApiProperty({ description: "Amount" })
	@IsNumber()
	amount: number;
}

export class UpdateResearcherBookingAssetPaymentDto {
	@ApiProperty({ description: "Booking Payment ID" })
	@IsUUID()
	bookingPaymentId: string;

	@ApiProperty({ description: "Booking Asset ID" })
	@IsUUID()
	bookingAssetId: string;

	@ApiProperty({ description: "Pricing ID" })
	@IsUUID()
	pricingId: string;

	@ApiProperty({ description: "Amount" })
	@IsNumber()
	amount: number;
}
