import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
	IsBoolean,
	IsBooleanString,
	IsEnum,
	IsNotEmpty,
	IsOptional,
	IsUUID,
	ValidateNested,
} from "class-validator";
import { Type } from "class-transformer";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { MinioFileOptions } from "@/so/modules/minio/minio.type";
import { EStaffType, Staff } from "@/so/entities/chronicle/cms/staff.entity";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

export class CreateStaffDto {
	@ApiProperty()
	@IsUUID()
	employeeId: string;

	@ApiProperty({ type: MinioFileOptions })
	@ValidateNested()
	@Type(() => MinioFileOptions)
	fileInfo: MinioFileOptions;

	@ApiProperty({
		type: LocaleValidationDto,
	})
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	messageTitle: LocaleValidationDto;

	@ApiProperty({ enum: EStaffType })
	@IsNotEmpty()
	@IsEnum(EStaffType)
	staffType: EStaffType;

	@ApiProperty({
		type: LocaleValidationDto,
	})
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	messageContent: LocaleValidationDto;

	@ApiProperty({
		default: true,
	})
	@IsOptional()
	@IsBoolean()
	isActive?: boolean = true;
	unitId: string;
	tenantId: string;
}

export class UpdateStaffDto {
	@ApiProperty({ required: false })
	@IsOptional()
	@IsUUID()
	employeeId?: string;

	@ApiProperty({ required: false, type: MinioFileOptions })
	@IsOptional()
	@ValidateNested()
	@Type(() => MinioFileOptions)
	fileInfo?: MinioFileOptions;

	@ApiProperty({ required: false, type: LocaleValidationDto })
	@IsOptional()
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	messageTitle?: LocaleValidationDto;

	@ApiProperty({ required: false, type: LocaleValidationDto })
	@IsOptional()
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	messageContent?: LocaleValidationDto;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsBoolean()
	isActive?: boolean;
}

export class StaffParams extends QueryParamsDto<Staff> {
	@ApiPropertyOptional()
	@IsBooleanString()
	@IsOptional()
	isActive?: boolean;
}
