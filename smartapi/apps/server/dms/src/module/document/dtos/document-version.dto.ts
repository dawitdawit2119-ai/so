import { MinioFileOptions } from "@/so/modules/minio/minio.type";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
	IsArray,
	IsNotEmpty,
	IsNotEmptyObject,
	IsNumber,
	IsOptional,
	IsString,
	IsUUID,
	ValidateNested,
} from "class-validator";
import { BulkScopeDto } from "./bulk-scope.dto";

export class DocumentVersionDto {
	@ApiProperty({ description: "Version number" })
	@IsNumber()
	@IsNotEmpty()
	versionNumber: number;

	@ApiProperty({ description: "File information" })
	@ValidateNested()
	@Type(() => Object)
	@IsNotEmpty()
	fileInfo: MinioFileOptions;

	@ApiProperty({ description: "Document ID" })
	@IsString()
	@IsNotEmpty()
	documentId: string;

	@ApiProperty({ description: "Editor collaborator ID", nullable: true })
	@IsString()
	@IsOptional()
	editorId?: string | null;
}

export class CreateDocumentVersionDto extends DocumentVersionDto {}

export class UpdateDocumentVersionDto {
	@ApiProperty({ description: "Version number", required: false })
	@IsNumber()
	@IsOptional()
	versionNumber?: number;

	@ApiProperty({ description: "File information", required: false })
	@ValidateNested()
	@Type(() => Object)
	@IsOptional()
	fileInfo?: MinioFileOptions;

	@ApiProperty({ description: "Editor collaborator ID", required: false })
	@IsString()
	@IsOptional()
	editorId?: string;
}

export class RenameDocumentVersionDto {
	@ApiProperty({
		type: LocaleValidationDto,
		description: "Localized name of the document",
		required: false,
	})
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	@IsNotEmptyObject()
	name?: LocaleValidationDto;

	@ApiProperty({ description: "Document version ID" })
	@IsString()
	@IsNotEmpty()
	documentId: string;
}

export class CopyDocumentVersionDto extends BulkScopeDto {
	@ApiPropertyOptional({
		description:
			"Destination parent folder for copied/moved items (omit for root)",
	})
	@IsUUID()
	@IsOptional()
	destinationFolderId?: string;
}

export class BulkArchiveDocumentFolderDto extends BulkScopeDto {}
