import { MinioFileOptions } from "@/so/modules/minio/minio.type";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
	IsNotEmpty,
	IsObject,
	IsOptional,
	IsString,
	ValidateNested,
} from "class-validator";
import { DraftRecordDto } from "src/module/record/dtos/record-draft.dto";

export class CreateTemplateDto {
	@ApiProperty({
		description:
			"Unique code identifier for the template (e.g. MEMO, LETTER_OUTGOING)",
		example: "MEMO",
	})
	@IsString()
	@IsNotEmpty()
	code: string;

	@ApiProperty({
		type: LocaleValidationDto,
		description: "Localized template name in Amharic and English",
	})
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;

	@ApiProperty({
		type: LocaleValidationDto,
		description: "Optional localized description of the template",
		required: false,
	})
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	description?: LocaleValidationDto;
}

export class UpdateTemplateDto {
	@ApiProperty({
		description: "Unique code identifier for the template",
		example: "MEMO",
	})
	@IsString()
	@IsNotEmpty()
	code: string;

	@ApiProperty({
		type: LocaleValidationDto,
		description: "Localized template name in Amharic and English",
	})
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;

	@ApiProperty({
		type: LocaleValidationDto,
		description: "Optional localized description of the template",
		required: false,
	})
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	description?: LocaleValidationDto;
}

export class TemplateSettingDto {
	@ApiProperty({
		description:
			"Setting code key corresponding to a known template setting (e.g. letter-fonts, page-margin, letter-labels-text)",
		example: "letter-fonts",
	})
	@IsString()
	@IsNotEmpty()
	code: string;

	@ApiProperty({
		description:
			"Setting value as a JSON object. Shape depends on the setting code (e.g. font sizes, margin values, label overrides).",
		example: { fontSize: "12px", fontFamily: "Times New Roman" },
	})
	@IsObject()
	@IsNotEmpty()
	value: Object;

	@ApiProperty({
		description:
			"ID of an existing TemplateSettingValue to update. Omit when creating a new value.",
		required: false,
		example: "3fa85f64-5717-4562-b3fc-2c963f66afa6",
	})
	@IsString()
	@IsOptional()
	id?: string;

	@ApiProperty({
		description:
			"UUID of the associated resource (e.g. logo, stamp image). Null when the setting is not resource-bound.",
		required: false,
		example: "3fa85f64-5717-4562-b3fc-2c963f66afa6",
	})
	@IsString()
	@IsOptional()
	resourceId?: string | null;
}

export class TemplateResourceDto {
	@ApiProperty({
		description: "UUID of the resource (image/file) to attach to the template",
		example: "3fa85f64-5717-4562-b3fc-2c963f66afa6",
	})
	@IsString()
	@IsNotEmpty()
	resourceId: string;

	@ApiProperty({
		type: () => MinioFileOptions,
		description:
			"Optional MinIO file metadata for the resource (same shape as Resource.fileInfo)",
		required: false,
	})
	@ValidateNested()
	@Type(() => MinioFileOptions)
	@IsOptional()
	fileInfo?: MinioFileOptions;

	@ApiProperty({
		description:
			"Optional presigned download URL for the resource (used when fileInfo is omitted)",
		required: false,
	})
	@IsString()
	@IsOptional()
	presigned?: string;
}

export class TemplateSampleDto {
	@ApiProperty({
		type: DraftRecordDto,
		description:
			"Draft record data used to populate the sample with realistic field values",
		required: false,
	})
	@ValidateNested()
	@Type(() => DraftRecordDto)
	@IsOptional()
	data?: DraftRecordDto;

	@ApiProperty({
		type: [TemplateSettingDto],
		description:
			"Template settings (fonts, margins, labels, etc.) to apply when rendering the sample PDF",
		required: false,
	})
	@ValidateNested()
	@Type(() => TemplateSettingDto)
	@IsOptional()
	settings?: TemplateSettingDto[];

	@ApiProperty({
		type: [TemplateResourceDto],
		description:
			"Resources (logos, stamps, header/footer images) to embed in the sample PDF",
		required: false,
	})
	@ValidateNested()
	@Type(() => TemplateResourceDto)
	@IsOptional()
	resources?: TemplateResourceDto[];
}
