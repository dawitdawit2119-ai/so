import { ApiProperty } from "@nestjs/swagger";
import {
	IsUUID,
	IsDateString,
	IsNotEmpty,
	IsString,
	IsOptional,
} from "class-validator";

export class CreateResearcherBookingDto {
	@ApiProperty({ format: "uuid", description: "Researcher ID" })
	@IsUUID()
	@IsNotEmpty()
	researcherId: string;

	@ApiProperty({ format: "date-time", description: "Booking Date" })
	@IsDateString()
	bookingDate: string;

	@ApiProperty({ description: "Purpose" })
	@IsString()
	@IsOptional()
	purpose: string;

	@ApiProperty({ type: "string", format: "uuid", isArray: true })
	@IsUUID("4", { each: true })
	@IsNotEmpty({ each: true })
	assets: string[];
}

export class UpdateResearcherBookingDto {
	@ApiProperty({ format: "uuid", description: "Researcher ID" })
	@IsUUID()
	@IsNotEmpty()
	researcherId: string;

	@ApiProperty({ format: "date-time", description: "Booking Date" })
	@IsDateString()
	bookingDate: string;

	@ApiProperty({ description: "Purpose" })
	@IsString()
	@IsOptional()
	purpose: string;
}
