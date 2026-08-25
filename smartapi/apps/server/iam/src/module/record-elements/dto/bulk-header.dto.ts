import { MinioFileOptions } from "@/so/modules/minio/minio.type";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
	IsArray,
	IsEnum,
	IsNotEmpty,
	IsOptional,
	IsString,
} from "class-validator";
import { MaxFileSize } from "@/so/utils/decorators/file-size.decorator";
import { ERecordType } from "@/so/utils/enums/statuses/record-type.enum";

export class BulkHeaderDto {
	@ApiProperty({ type: MinioFileOptions })
	@IsNotEmpty()
	@Type(() => MinioFileOptions)
	@MaxFileSize(1 * 1024 * 1024)
	fileInfo: MinioFileOptions;

	@ApiProperty()
	@IsNotEmpty()
	name: LocaleValidationDto;

	@ApiProperty()
	@IsNotEmpty()
	unitId: string;

	@ApiProperty()
	@IsOptional()
	@IsArray()
	@IsString({ each: true })
	positionIds: string[];

	@ApiProperty()
	@IsOptional()
	@IsEnum(ERecordType)
	recordTypeKey: ERecordType;
}
