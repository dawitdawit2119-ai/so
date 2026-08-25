import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsNotEmpty, IsString, IsUUID, ValidateNested } from "class-validator";

export class DefaultUnitDto {
	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;

	@ApiProperty({ example: "finance" })
	@IsString()
	key: string;

	@ApiProperty({ example: "Default unit used for finance team" })
	@IsString()
	description: string;

	@ApiProperty({
		description: "Foreign key to organization type",
	})
	@IsNotEmpty()
	@IsUUID()
	organizationTypeId?: string;
}
