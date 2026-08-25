import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
	IsUUID,
	IsOptional,
	IsNotEmpty,
	IsNumber,
	ValidateNested,
} from "class-validator";

export class PlanYearRequestDto {
	@ApiProperty({ description: "Year" })
	@IsNumber()
	year: number;

	@ApiProperty({ type: LocaleValidationDto, description: "Localized name" })
	@IsNotEmpty()
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;

	@ApiProperty({
		type: LocaleValidationDto,
		description: "Localized description",
		required: false,
	})
	@IsOptional()
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	description?: LocaleValidationDto;

	@ApiProperty({
		description: "Organization ID",
		type: "string",
		format: "uuid",
	})
	@IsUUID()
	organizationId: string;
}
