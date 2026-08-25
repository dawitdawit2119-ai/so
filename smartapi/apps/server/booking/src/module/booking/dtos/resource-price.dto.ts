import { ApiProperty } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import {
	IsNotEmpty,
	IsOptional,
	IsUUID,
	IsNumber,
	IsDateString,
	IsDate,
	IsString,
} from "class-validator";

export class ResourcePriceDto {
	@ApiProperty({ format: "uuid", description: "Resource ID" })
	@IsNotEmpty()
	@IsUUID()
	resourceId: string;

	@ApiProperty({ description: "Base price" })
	@IsNotEmpty()
	@IsNumber()
	basePrice: number;

	@ApiProperty({ description: "Currency" })
	@IsNotEmpty()
	@IsString()
	currency: string;

	@ApiProperty({ description: "Start date of the price validity" })
	@IsNotEmpty()
	@Transform(({ value }) => (value ? new Date().toISOString() : value))
	@IsDateString()
	startDate: Date;

	@ApiProperty({
		description: "End date of the price validity",
		required: false,
	})
	@IsOptional()
	@Transform(({ value }) => (value ? new Date().toISOString() : value))
	@IsDateString()
	endDate?: Date;
}
