import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
	IsArray,
	IsNotEmpty,
	IsNumber,
	IsOptional,
	IsString,
	IsUUID,
	ValidateNested,
} from "class-validator";

export class DefaultPositionDto {
	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;

	@ApiProperty({ example: "finance-officer" })
	@IsString()
	key: string;

	@ApiProperty({ example: "Default position for the finance office" })
	@IsString()
	description: string;

	@ApiProperty({ example: 1 })
	@IsNumber()
	rank: number;

	@ApiProperty({
		description: "Foreign key to parent default position",
		required: false,
	})
	@IsUUID()
	@IsOptional()
	parentId?: string;

	@ApiProperty({ description: "Foreign key to default unit" })
	@IsNotEmpty()
	@IsUUID()
	defaultUnitId: string;
}

export class DefaultPositionTreeDto extends DefaultPositionDto {
	@ApiProperty({
		type: [DefaultPositionTreeDto],
		required: false,
	})
	@IsOptional()
	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => DefaultPositionTreeDto)
	childDefaultPositions?: DefaultPositionTreeDto[];
}

export class DefaultPositionBulkUpdateDto {
	@ApiProperty({ description: "Foreign key to default unit" })
	@IsUUID()
	@IsNotEmpty()
	defaultUnitId: string;

	@ApiProperty({ type: [DefaultPositionTreeDto] })
	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => DefaultPositionTreeDto)
	positions: DefaultPositionTreeDto[];
}

export class DefaultPositionHierarchyParamDto {
	@ApiProperty({ description: "Default unit ID" })
	@IsUUID()
	@IsNotEmpty()
	defaultUnitId: string;
}
