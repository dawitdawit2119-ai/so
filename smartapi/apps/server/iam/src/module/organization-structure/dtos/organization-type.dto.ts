import { ApiProperty } from "@nestjs/swagger";
import { IsOptional, IsString, IsUUID, ValidateNested } from "class-validator";
import { Type } from "class-transformer";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";

export class OrganizationTypeDto {
	@ApiProperty({ format: "uuid", description: "Unique ID of the entity" })
	@IsUUID()
	@IsOptional()
	id: string;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;

	@ApiProperty({ example: "my-unique-key" })
	@IsString()
	key: string;
}
