import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ERecordType } from "@/so/utils/enums/statuses/record-type.enum";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsEnum, IsNotEmpty, IsOptional, IsUUID } from "class-validator";
import { Transform } from "class-transformer";

export class RecordSuffixDto {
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
	@IsNotEmpty()
	@IsEnum(ERecordType)
	recordTypeKey!: ERecordType;
}

export class RecordPrefixParamDto {
	@ApiProperty()
	@IsNotEmpty()
	@IsUUID("4")
	unitId?: string;

	@ApiProperty({ enum: ERecordType })
	@IsNotEmpty()
	@IsEnum(ERecordType)
	recordTypeKey!: ERecordType;
}

export class RecordPrefixWithTagsParamDto {
	@ApiProperty()
	@IsNotEmpty()
	@IsUUID("4")
	unitId?: string;

	@ApiProperty()
	@IsNotEmpty()
	@IsUUID("4")
	recordTagId!: string;
}

export class PositionReferenceParamDto {
	@ApiPropertyOptional()
	@IsOptional()
	@IsUUID("4")
	positionId: string;

	@ApiProperty()
	@IsNotEmpty()
	@IsUUID("4")
	unitId: string;

	@ApiProperty({ enum: ERecordType })
	@IsNotEmpty()
	@IsEnum(ERecordType)
	recordTypeKey: ERecordType;
}
