import { MinioFileOptions } from "@/so/modules/minio/minio.type";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsNotEmpty, IsOptional } from "class-validator";

export class EmployeeStampDto {
	@ApiProperty({ type: MinioFileOptions })
	@IsNotEmpty()
	@Type(() => MinioFileOptions)
	fileInfo: MinioFileOptions;

	@ApiProperty()
	@IsNotEmpty()
	name: LocaleValidationDto;

	@ApiProperty()
	@IsOptional()
	locale: string;

	@ApiProperty()
	@IsNotEmpty()
	employeePositionId: string;
}
