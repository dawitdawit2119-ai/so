import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
	IsNotEmpty,
	IsOptional,
	IsString,
	IsUUID,
	ValidateNested,
} from "class-validator";

export class TenantDto {
	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;

	@ApiProperty({ description: "Contact information", required: false })
	@IsOptional()
	contactInfo?: string;

	@ApiProperty({
		description: "Key of the record",
	})
	@IsNotEmpty()
	@IsString()
	key: string;

	@ApiProperty({ description: "Address", required: false })
	@IsOptional()
	address?: string;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	description?: LocaleValidationDto;
}
