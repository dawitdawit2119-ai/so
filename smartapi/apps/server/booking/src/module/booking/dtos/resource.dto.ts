import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
	IsNotEmpty,
	IsNumber,
	IsOptional,
	IsString,
	IsUUID,
	ValidateNested,
} from "class-validator";

export class ResourceDto {
	// @ApiProperty({
	// 	format: "uuid",
	// 	description: "Client ID associated with the resource",
	// })
	// @IsNotEmpty()
	// @IsUUID()
	tenantId: string;

	@ApiProperty({
		description: "Key of the record",
	})
	@IsNotEmpty()
	@IsString()
	key: string;

	@ApiProperty({
		description: "Capacity of the resource",
		type: Number,
		example: 10,
	})
	@IsNotEmpty()
	@IsNumber()
	capacity: number;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	description?: LocaleValidationDto;

	@ApiProperty({ description: "Resource Type ID" })
	@IsNotEmpty()
	@IsUUID()
	resourceTypeId: string;
}
