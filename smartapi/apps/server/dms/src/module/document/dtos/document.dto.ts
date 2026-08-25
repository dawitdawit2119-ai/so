import { MinioFileOptions } from "@/so/modules/minio/minio.type";
import { EDocumentType } from "@/so/modules/only-office/only-office.type";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { OcrLanguage } from "@/so/utils/enums/dms/dms.enum";
import { ERequestFormType } from "@/so/utils/enums/statuses/request-form.enum";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Transform, Type } from "class-transformer";
import {
	IsArray,
	IsBoolean,
	IsDateString,
	IsEnum,
	IsNotEmpty,
	IsOptional,
	IsString,
	IsUUID,
	ValidateNested,
} from "class-validator";
import { normalizeDocumentType } from "src/util/dms-document-type.util";
import {
	FilterSpecificationDto,
	parseSpecificationFilter,
} from "./specification-filter.dto";
import { BulkScopeDto } from "./bulk-scope.dto";
import { DmsUploadFileInfoDto } from "./dms-upload-file-info.dto";

export enum EDocumentUploadStatus {
	COMPLETED = "COMPLETED",
	FAILED = "FAILED",
}
export class DocumentDto {
	@ApiProperty({
		type: LocaleValidationDto,
		description: "Localized name of the document",
	})
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	@IsNotEmpty()
	name: LocaleValidationDto;

	@ApiProperty({ description: "Unique slug for the document" })
	@IsString()
	@IsNotEmpty()
	slug: string;

	@ApiProperty({ description: "Unique slug for the document" })
	@IsEnum(EDocumentType)
	@IsNotEmpty()
	documentType: EDocumentType;

	@ApiProperty({ description: "Unique slug for the document" })
	@IsOptional()
	@IsUUID()
	folderId: string;

	@ApiProperty({ type: DmsUploadFileInfoDto })
	@IsOptional()
	@Type(() => DmsUploadFileInfoDto)
	@ValidateNested({ each: true })
	fileInfo?: DmsUploadFileInfoDto;

	@ApiProperty({ description: "Unique slug for the document" })
	@IsOptional()
	@IsUUID()
	templateId: string;

	@ApiPropertyOptional({
		description:
			"Request-form workflow kind (travel advance, payment summary, memo, …)",
		enum: ERequestFormType,
	})
	@IsOptional()
	@IsEnum(ERequestFormType)
	requestFormType?: ERequestFormType | null;

	@ApiProperty({
		description: "Language of the document text for OCR processing",
		enum: ["eng", "amh", "eng+amh"],
		required: false,
		default: "eng+amh",
	})
	@IsOptional()
	@IsEnum(["eng", "amh", "eng+amh"])
	ocrLanguage?: OcrLanguage;

	isTemplate?: boolean;

	organizationId?: string;
	unitId?: string;
	initiatorId?: string;
	retentionUntil?: Date;
	retentionRuleId?: string;
	tenantId?: string;
	presignedForCustomFileUpload?: {
		presigned: string | null;
		fileInfo: MinioFileOptions;
	};
}

export class CreateDocumentDto extends DocumentDto {}

export class UpdateDocumentDto {
	@ApiProperty({
		type: LocaleValidationDto,
		description: "Localized name of the document",
		required: false,
	})
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	@IsOptional()
	name?: LocaleValidationDto;

	@ApiProperty({ description: "Unique slug for the document", required: false })
	slug?: string;
	@IsString()
	@IsOptional()
	organizationId?: string;
	unitId?: string;
	initiatorId?: string;

	@ApiPropertyOptional({
		description: "Request-form workflow kind",
		enum: ERequestFormType,
	})
	@IsOptional()
	@IsEnum(ERequestFormType)
	requestFormType?: ERequestFormType | null;
}

export class FilterDocumentsDto {
	@ApiProperty({
		description: "Filter by document type",
		required: false,
		enum: EDocumentType,
	})
	@Transform(({ value }) => normalizeDocumentType(value))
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

	@ApiProperty({
		description: "Search documents by name (partial match, both languages)",
		required: false,
	})
	@IsString()
	@IsOptional()
	name?: string;

	@ApiProperty({
		description: "Filter by parent folder ID (use null for root-level items)",
		required: false,
	})
	@IsUUID()
	@IsOptional()
	parentId?: string;

	@ApiProperty({
		description:
			"Include only documents created on or after this date (ISO 8601)",
		required: false,
		example: "2024-01-01",
	})
	@IsDateString()
	@IsOptional()
	fromDate?: string;

	@ApiProperty({
		description:
			"Include only documents created on or before this date (ISO 8601)",
		required: false,
		example: "2024-12-31",
	})
	@IsDateString()
	@IsOptional()
	toDate?: string;

	@ApiProperty({
		description:
			"When true returns only template documents; when false (default) returns only regular documents",
		required: false,
	})
	@IsBoolean()
	@IsOptional()
	isTemplate?: boolean;

	@ApiPropertyOptional({
		description:
			"Advanced dynamic filter specification (JSON object or URL-encoded JSON string). Supports nested AND/OR groups and operators: eq, ne, gt, gte, lt, lte, contains, like, startsWith, endsWith, in, notIn, isNull, isNotNull, between. Filterable fields: id, slug, name, nameEn, nameAm, createdAt, updatedAt, deletedAt, type, documentType, parentId, folderId, ownerName, fileSize, isTemplate.",
		type: Object,
		example: {
			logic: "AND",
			conditions: [
				{ field: "type", operator: "eq", value: "document" },
				{ field: "documentType", operator: "eq", value: "WORD" },
			],
			groups: [
				{
					logic: "OR",
					conditions: [
						{ field: "name", operator: "contains", value: "report" },
						{ field: "ownerName", operator: "contains", value: "John" },
					],
				},
			],
		},
	})
	@Transform(({ value }) => parseSpecificationFilter(value))
	@IsOptional()
	@ValidateNested()
	@Type(() => FilterSpecificationDto)
	spec?: FilterSpecificationDto;

	@ApiPropertyOptional({
		description: "Alias for `spec` — same advanced filter specification.",
		type: Object,
	})
	@Transform(({ value }) => parseSpecificationFilter(value))
	@IsOptional()
	@ValidateNested()
	@Type(() => FilterSpecificationDto)
	filters?: FilterSpecificationDto;
}

export class MyDocumentsSummaryDto {
	@ApiProperty({
		description:
			"Folders and documents at root on My (matches GET /folders/mine/sub)",
	})
	activeDocuments: number;

	@ApiProperty({
		description:
			"Archived folders and documents at root (matches GET /folders/mine/archived/sub)",
	})
	archivedDocuments: number;

	@ApiProperty({
		description: "Total storage used information",
		type: Object,
		example: { storageUsedBytes: 1048576, storageLimitBytes: 1073741824 },
	})
	totalStorageUsed: {
		storageUsedBytes: number;
		storageLimitBytes: number;
	};

	@ApiProperty({
		description:
			"Items (documents and folders) the user has marked as favourite",
	})
	favoriteDocuments: number;

	@ApiProperty({
		description:
			"Folders and documents shared with me at root (matches folders/collaborations/sub)",
	})
	sharedToMeDocuments: number;
}

export class BulkSoftDeleteDocumentsDto extends BulkScopeDto {}

export class BulkDownloadDto {
	@ApiProperty({
		description: "Array of document IDs to download",
		type: [String],
	})
	@IsArray()
	@IsUUID("all", { each: true })
	ids: string[];
}

export class DocumentUploadStatusDto {
	@ApiProperty({ description: "Document ID" })
	@IsUUID()
	@IsNotEmpty()
	documentId: string;

	@ApiProperty({
		description: "Upload status for the document",
		enum: EDocumentUploadStatus,
	})
	@IsEnum(EDocumentUploadStatus)
	@IsNotEmpty()
	uploadStatus: EDocumentUploadStatus;
}
