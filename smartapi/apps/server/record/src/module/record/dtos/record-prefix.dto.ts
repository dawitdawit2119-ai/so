import { RecordPrefix } from "@/so/entities/record/record/record-prefix.entity";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ERecordType } from "@/so/utils/enums/statuses/record-type.enum";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Transform, Type } from "class-transformer";
import {
	IsEnum,
	IsInt,
	IsNotEmpty,
	IsOptional,
	IsUUID,
	Min,
} from "class-validator";

export class RecordPrefixDto {
	@ApiProperty()
	@IsNotEmpty()
	name?: LocaleValidationDto;

	@ApiProperty({ type: "string", format: "uuid" })
	@IsNotEmpty()
	unitId!: string;

	@ApiProperty({ type: "boolean", default: false })
	@IsOptional()
	@Transform(({ value }) => (value === undefined ? false : value))
	isForCC: boolean = false;

	@ApiProperty({ enum: ERecordType })
	@IsOptional()
	@IsEnum(ERecordType)
	recordTypeKey!: ERecordType;

	@ApiPropertyOptional()
	@IsOptional()
	@Type(() => Number)
	@IsInt()
	@Min(1)
	count?: number;
}

export class RecordPrefixQueryParamDto extends QueryParamsDto<RecordPrefix> {
	@ApiPropertyOptional()
	@IsUUID()
	@IsOptional()
	positionId?: string;

	@ApiPropertyOptional()
	@IsUUID()
	@IsOptional()
	recordTagId?: string;
}
