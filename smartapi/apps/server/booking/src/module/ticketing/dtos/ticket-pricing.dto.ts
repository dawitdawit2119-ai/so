import { ApiProperty } from "@nestjs/swagger";
import { IsNumber, IsUUID, ValidateNested } from "class-validator";
import { Type } from "class-transformer";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";

export class CreateTicketPricingDto {
	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;

	@ApiProperty({ format: "uuid" })
	@IsUUID()
	ticketCategoryId: string;

	@ApiProperty({ format: "uuid" })
	@IsUUID()
	ticketSubCategoryId: string;

	@ApiProperty({ description: "Price" })
	@IsNumber()
	price: number;
}

export class UpdateTicketPricingDto {
	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;

	@ApiProperty({ format: "uuid" })
	@IsUUID()
	ticketCategoryId: string;

	@ApiProperty({ format: "uuid" })
	@IsUUID()
	ticketSubCategoryId: string;

	@ApiProperty({ description: "Price" })
	@IsNumber()
	price: number;
}
