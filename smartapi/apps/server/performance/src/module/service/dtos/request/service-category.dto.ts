import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
	IsString,
	IsNotEmpty,
	IsOptional,
	IsUUID,
	ValidateNested,
} from "class-validator";

export class ServiceCategoryRequestDto {
	@ApiProperty({ description: "Unique slug for the category" })
	@IsString()
	@IsNotEmpty()
	slug: string;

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
	@ValidateNested()
	@IsOptional()
	@Type(() => LocaleValidationDto)
	description?: LocaleValidationDto;

	@ApiProperty({ description: "Organization ID", type: String, format: "uuid" })
	@IsUUID()
	organizationId: string;
}
