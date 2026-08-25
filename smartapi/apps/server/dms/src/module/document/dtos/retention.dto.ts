import {
	ERetentionAction,
	ERetentionPeriodUnit,
	ERetentionStartFrom,
} from "@/so/entities/dms/retention.entity";
import { EDocumentType } from "@/so/modules/only-office/only-office.type";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
	IsEnum,
	IsInt,
	IsOptional,
	IsString,
	IsUUID,
	Min,
	ValidateNested,
} from "class-validator";

export class CreateRetentionPolicyDto {
	@ApiProperty({
		description: "Multilingual retention policy name",
		type: LocaleValidationDto,
	})
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;

	@ApiProperty()
	@IsUUID()
	organizationId: string;

	@ApiProperty({
		example: 5,
		description: "How long to keep the document",
	})
	@IsInt()
	@Min(0)
	periodValue: number;

	@ApiProperty({
		enum: ERetentionPeriodUnit,
	})
	@IsEnum(ERetentionPeriodUnit)
	periodUnit: ERetentionPeriodUnit;

	@ApiProperty({
		enum: ERetentionStartFrom,
	})
	@IsEnum(ERetentionStartFrom)
	startFrom: ERetentionStartFrom;

	@ApiProperty({
		enum: ERetentionAction,
	})
	@IsEnum(ERetentionAction)
	action: ERetentionAction;

	@ApiPropertyOptional({
		enum: EDocumentType,
		description: "Optional – apply only to specific document type",
	})
	@IsOptional()
	@IsEnum(EDocumentType)
	documentType?: EDocumentType;

	@ApiPropertyOptional({
		description: "Optional description of this policy",
	})
	@IsOptional()
	@IsString()
	description?: string;
}

export class UpdateRetentionPolicyDto extends CreateRetentionPolicyDto {}
