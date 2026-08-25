import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { Optional } from "@nestjs/common";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
	IsArray,
	IsNotEmpty,
	IsString,
	IsUUID,
	ValidateNested,
} from "class-validator";

export class PositionTypeDto {
	@ApiProperty({
		type: LocaleValidationDto,
		description: "Localized name of the organization",
	})
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;

	@ApiProperty({
		description: "Foreign key to unit",
		required: false,
	})
	@IsNotEmpty()
	@IsString()
	unitId?: string;

	@ApiProperty({
		description: "Foreign key to unit",
		required: false,
	})
	@IsNotEmpty()
	@IsString()
	key?: string;
}

export class MigratePositionFromParamsDto {
	@ApiProperty({
		description: "A valid UUID",
	})
	@IsUUID()
	@IsNotEmpty()
	fromId: string;

	@ApiProperty({
		description: "A valid UUID",
	})
	@IsUUID()
	@IsNotEmpty()
	toId: string;
}

export class MigratePositionFromDto {
	@ApiProperty({
		description: "Array of position IDs",
		type: [String],
	})
	@IsArray()
	@IsUUID("all", { each: true })
	@IsNotEmpty()
	positionIds: string[];
}
