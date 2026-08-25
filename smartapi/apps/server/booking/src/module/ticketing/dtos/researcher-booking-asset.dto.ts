import { ApiProperty } from "@nestjs/swagger";
import { IsUUID, IsNotEmpty } from "class-validator";

export class CreateResearcherBookingAssetDto {
	@ApiProperty({ description: "Booking ID" })
	@IsUUID()
	@IsNotEmpty()
	bookingId: string;

	@ApiProperty({ description: "Asset ID" })
	@IsUUID()
	@IsNotEmpty()
	assetId: string;
}

export class UpdateResearcherBookingAssetDto {
	@ApiProperty({ description: "Booking ID" })
	@IsUUID()
	@IsNotEmpty()
	bookingId: string;

	@ApiProperty({ description: "Asset ID" })
	@IsUUID()
	@IsNotEmpty()
	assetId: string;
}
