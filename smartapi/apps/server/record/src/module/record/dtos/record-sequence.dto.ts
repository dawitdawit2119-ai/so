import { RecordSequence } from "@/so/entities/record/record/record-sequence.entity";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { ERecordSequenceType } from "@/so/utils/enums/statuses/record-type.enum";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
	IsEnum,
	IsInt,
	IsNotEmpty,
	IsOptional,
	IsUUID,
	Min,
} from "class-validator";

export class RecordSequenceListParamDto {
	@ApiProperty({ type: "string", format: "uuid" })
	@IsNotEmpty()
	@IsUUID("4")
	unitId: string;
}

export class RecordSequenceListQueryDto extends QueryParamsDto<RecordSequence> {
	@ApiPropertyOptional()
	@IsOptional()
	@Type(() => Number)
	@IsInt()
	year?: number;

	@ApiPropertyOptional({ enum: ERecordSequenceType })
	@IsOptional()
	@IsEnum(ERecordSequenceType)
	recordSequenceType?: ERecordSequenceType;

	@ApiPropertyOptional({ type: "string", format: "uuid" })
	@IsOptional()
	@IsUUID("4")
	recordPrefixId?: string;

	@ApiPropertyOptional({ type: "string", format: "uuid" })
	@IsOptional()
	@IsUUID("4")
	recordTagId?: string;
}

export class RecordSequenceParamDto {
	@ApiProperty({ type: "string", format: "uuid" })
	@IsNotEmpty()
	@IsUUID("4")
	recordSequenceId: string;
}

export class UpdateRecordSequenceDto {
	@ApiProperty()
	@Type(() => Number)
	@IsInt()
	@Min(1)
	count: number;
}
