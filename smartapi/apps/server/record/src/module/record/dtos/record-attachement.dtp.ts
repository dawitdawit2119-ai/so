import { MinioFileOptions } from "@/so/modules/minio/minio.type";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsNotEmpty, IsOptional, IsUUID } from "class-validator";

export class RecordAttachmentDto {
	@ApiProperty({ type: MinioFileOptions })
	@IsNotEmpty()
	@Type(() => MinioFileOptions)
	fileInfo: MinioFileOptions;

	@ApiProperty()
	@IsNotEmpty()
	name: LocaleValidationDto;

	@ApiProperty()
	@IsNotEmpty()
	recordContentId: string;

	@ApiPropertyOptional({
		description:
			"DMS document id when this attachment mirrors a request-form document",
	})
	@IsOptional()
	@IsUUID()
	sourceDocumentId?: string | null;
}

export class CreateRecordAttachmentDto {
	@ApiProperty({ type: MinioFileOptions })
	@IsNotEmpty()
	@Type(() => MinioFileOptions)
	fileInfo: MinioFileOptions;

	@ApiProperty()
	@IsNotEmpty()
	name: LocaleValidationDto;

	@ApiPropertyOptional({
		description:
			"DMS document id when this attachment mirrors a request-form document. Required to keep distinct forms that share an upload filename across Adjustment edits.",
	})
	@IsOptional()
	@IsUUID()
	sourceDocumentId?: string | null;
}
