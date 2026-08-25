import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsString, IsNotEmpty, ValidateNested } from "class-validator";

export class CreateResourceTypeDto {
	@ApiProperty({
		description:
			"Unique code identifier for the resource type (e.g. LETTER, MEMO, STAMP)",
		example: "LETTER",
	})
	@IsString()
	@IsNotEmpty()
	code: string;

	@ApiProperty({
		type: LocaleValidationDto,
		description: "Localized name of the resource type in Amharic and English",
	})
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;

	@ApiProperty({
		type: LocaleValidationDto,
		description:
			"Optional localized description of what this resource type represents",
		required: false,
	})
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	description?: LocaleValidationDto;
}

export class UpdateResourceTypeDto {
	@ApiProperty({
		description: "Unique code identifier for the resource type",
		example: "LETTER",
	})
	@IsString()
	@IsNotEmpty()
	code: string;

	@ApiProperty({
		type: LocaleValidationDto,
		description: "Localized name of the resource type in Amharic and English",
	})
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;

	@ApiProperty({
		type: LocaleValidationDto,
		description:
			"Optional localized description of what this resource type represents",
		required: false,
	})
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	description?: LocaleValidationDto;
}
