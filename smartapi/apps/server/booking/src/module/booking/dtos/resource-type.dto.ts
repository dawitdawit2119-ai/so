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

export class ResourceTypeDto {
	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name?: LocaleValidationDto;

	// @ApiProperty({
	// 	format: "uuid",
	// 	description: "Client ID associated with the resource",
	// })
	// @IsNotEmpty()
	// @IsUUID()
	tenantId: string;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	description?: LocaleValidationDto;
}
