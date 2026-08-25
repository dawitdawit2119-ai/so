import { ApiProperty } from "@nestjs/swagger";
import { IsUUID, ValidateNested } from "class-validator";
import { Type } from "class-transformer";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";

export class CreateTicketSubCategoryDto {
	@ApiProperty({ format: "uuid" })
	@IsUUID()
	ticketCategoryId: string;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;
}

export class UpdateTicketSubCategoryDto {
	@ApiProperty({ format: "uuid" })
	@IsUUID()
	ticketCategoryId: string;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;
}
