import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsNotEmpty, IsString, ValidateNested } from "class-validator";

export class ProjectDto {
	@ApiProperty({
		type: LocaleValidationDto,
		description: "Localized name of the organization",
	})
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;

	@ApiProperty({ description: "Unique organization key" })
	@IsString()
	key: string;

	@ApiProperty({
		description: "Foreign key to organization",
		required: false,
	})
	@IsNotEmpty()
	@IsString()
	unitId?: string;

	@ApiProperty({
		description: "Foreign key to organization",
		required: false,
	})
	@IsNotEmpty()
	@IsString()
	organizationId?: string;
}
