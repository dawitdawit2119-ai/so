import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsString, IsUUID, ValidateNested } from "class-validator";

export class CreateTemplateSettingDto {
	@ApiProperty({
		description: "UUID of the parent template this setting belongs to",
		example: "3fa85f64-5717-4562-b3fc-2c963f66afa6",
	})
	@IsUUID()
	templateId: string;

	@ApiProperty({
		description:
			"Unique code key for this setting within the template (e.g. letter-fonts, page-margin)",
		example: "letter-fonts",
	})
	@IsString()
	code: string;

	@ApiProperty({
		type: LocaleValidationDto,
		description: "Localized display name of the setting in Amharic and English",
	})
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;

	@ApiProperty({
		type: LocaleValidationDto,
		description:
			"Optional localized description explaining what this setting controls",
		required: false,
	})
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	description?: LocaleValidationDto;

	@ApiProperty({
		description:
			"UUID of the resource type that categorizes this setting (e.g. Letter, Memo)",
		example: "3fa85f64-5717-4562-b3fc-2c963f66afa6",
	})
	@IsUUID()
	resourceTypeId: string;
}

export class UpdateTemplateSettingDto {
	@ApiProperty({
		description: "UUID of the parent template this setting belongs to",
		example: "3fa85f64-5717-4562-b3fc-2c963f66afa6",
	})
	@IsUUID()
	templateId: string;

	@ApiProperty({
		description: "Unique code key for this setting within the template",
		example: "letter-fonts",
	})
	@IsString()
	code: string;

	@ApiProperty({
		type: LocaleValidationDto,
		description: "Localized display name of the setting in Amharic and English",
	})
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;

	@ApiProperty({
		type: LocaleValidationDto,
		description:
			"Optional localized description explaining what this setting controls",
		required: false,
	})
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	description?: LocaleValidationDto;

	@ApiProperty({
		description: "UUID of the resource type that categorizes this setting",
		example: "3fa85f64-5717-4562-b3fc-2c963f66afa6",
	})
	@IsUUID()
	resourceTypeId: string;
}
