import { ApiProperty } from "@nestjs/swagger";
import {
	IsNotEmpty,
	IsOptional,
	IsString,
	IsUUID,
	ValidateNested,
} from "class-validator";
import { LocaleValidationDto } from "./locale-validation.dto";
import { Type } from "class-transformer";

export class PositionDto {
	@ApiProperty({ format: "uuid", description: "Unique identifier" })
	@IsUUID()
	@IsOptional()
	id: string;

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
		description: "Foreign key to unit",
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

	@ApiProperty({
		description: "Foreign key to position",
		required: false,
	})
	@IsOptional()
	@IsUUID()
	parentPositionId?: string;

	@ApiProperty({
		description: "Foreign key to  project",
		required: false,
	})
	@IsOptional()
	@IsUUID()
	projectId?: string;

	@ApiProperty({
		description: "Foreign key to position type",
		required: false,
	})
	@IsOptional()
	@IsUUID()
	positionTypeId?: string;

	rank: number;
}
