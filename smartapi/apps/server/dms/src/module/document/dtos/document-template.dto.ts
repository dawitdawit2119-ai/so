import { EDocumentType } from "@/so/modules/only-office/only-office.type";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ERequestFormType } from "@/so/utils/enums/statuses/request-form.enum";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
	IsBoolean,
	IsEnum,
	IsNotEmpty,
	IsOptional,
	IsString,
	IsUUID,
	ValidateNested,
} from "class-validator";

export class DocumentTemplateDto {
	@ApiProperty({ description: "Document ID for the template" })
	@IsUUID()
	@IsNotEmpty()
	documentId: string;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	@IsNotEmpty()
	name: LocaleValidationDto;

	@ApiProperty({ enum: EDocumentType })
	@IsEnum(EDocumentType)
	@IsNotEmpty()
	documentType: EDocumentType;

	@ApiPropertyOptional({
		description: "Request-form workflow kind for this template",
		enum: ERequestFormType,
	})
	@IsOptional()
	@IsEnum(ERequestFormType)
	requestFormType?: ERequestFormType | null;

	@ApiProperty({ required: false })
	@IsBoolean()
	@IsOptional()
	isTemplate?: boolean;

	@IsUUID()
	@IsOptional()
	createdById?: string;
}

export class CreateDocumentTemplateDto extends DocumentTemplateDto {}

export class UpdateDocumentTemplateDto {
	@ApiProperty({ type: LocaleValidationDto, required: false })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	@IsOptional()
	name?: LocaleValidationDto;

	@ApiProperty({ enum: EDocumentType, required: false })
	@IsEnum(EDocumentType)
	@IsOptional()
	documentType?: EDocumentType;

	@ApiPropertyOptional({
		description: "Request-form workflow kind",
		enum: ERequestFormType,
	})
	@IsOptional()
	@IsEnum(ERequestFormType)
	requestFormType?: ERequestFormType | null;

	@ApiProperty({ required: false })
	@IsBoolean()
	@IsOptional()
	isTemplate?: boolean;

	@IsUUID()
	@IsOptional()
	updatedById?: string;
}

export class FilterDocumentTemplateDto {
	@ApiProperty({ type: String, required: false })
	@IsString()
	@IsOptional()
	name?: string;

	@ApiProperty({ enum: EDocumentType, required: false })
	@IsEnum(EDocumentType)
	@IsOptional()
	documentType?: EDocumentType;

	@ApiPropertyOptional({
		description: "Filter by request-form workflow kind",
		enum: ERequestFormType,
	})
	@IsOptional()
	@IsEnum(ERequestFormType)
	requestFormType?: ERequestFormType;
}
