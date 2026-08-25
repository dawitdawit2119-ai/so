import { MinioFileOptions } from "@/so/modules/minio/minio.type";
import {
	EDocumentCollaboratorRole,
	EDocumentType,
} from "@/so/modules/only-office/only-office.type";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { EOcrStatus } from "@/so/utils/enums/dms/dms.enum";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { DocumentCollaboratorDto } from "../document-collaborator.dto";

export class PresignedUrlDto {
	@ApiProperty()
	presigned: string;

	@ApiProperty({ type: MinioFileOptions })
	fileInfo: MinioFileOptions;
}

/* ---------- OnlyOffice DTOs ---------- */

export class OnlyOfficePermissionsDto {
	@ApiProperty()
	edit: boolean;

	@ApiProperty()
	comment: boolean;

	@ApiProperty()
	copy: boolean;

	@ApiProperty()
	download: boolean;

	@ApiProperty()
	print: boolean;

	@ApiProperty()
	fillForms: boolean;

	@ApiProperty()
	modifyContentControl: boolean;

	@ApiProperty()
	reviewChanges: boolean;
}

export class OnlyOfficeDocumentDto {
	@ApiProperty()
	fileType: string;

	@ApiProperty()
	title: string;

	@ApiProperty()
	url: string;

	@ApiProperty()
	key: string;

	@ApiProperty({ type: OnlyOfficePermissionsDto })
	permissions: OnlyOfficePermissionsDto;
}

export class OnlyOfficeUserDto {
	@ApiProperty()
	id: string;

	@ApiProperty()
	name: string;
}

export class OnlyOfficeEditorConfigDto {
	@ApiProperty()
	callbackUrl: string;

	@ApiProperty({ type: OnlyOfficeUserDto })
	user: OnlyOfficeUserDto;

	@ApiProperty({ enum: ["edit", "view"] })
	mode: "edit" | "view";

	@ApiProperty({
		required: false,
		type: Object,
		example: { autosave: false, forcesave: true },
	})
	customization?: {
		autosave?: boolean;
		forcesave?: boolean;
	};
}

export class OnlyOfficeConfigDto {
	@ApiProperty({ type: OnlyOfficeDocumentDto })
	document: OnlyOfficeDocumentDto;

	@ApiProperty({ enum: EDocumentType })
	documentType: EDocumentType;

	@ApiProperty({ type: OnlyOfficeEditorConfigDto })
	editorConfig: OnlyOfficeEditorConfigDto;

	@ApiProperty({
		description: "JWT token signed with OnlyOffice secret",
	})
	token: string;
}

/* ---------- List item DTO (used by /mine, /archived, /search) ---------- */

export class DocumentVersionSummaryDto {
	@ApiProperty({ description: "Version ID" })
	id: string;

	@ApiProperty({ description: "1-based version number" })
	versionNumber: number;

	@ApiProperty({
		type: MinioFileOptions,
		description: "File metadata (name, size, type)",
	})
	fileInfo: MinioFileOptions;

	@ApiProperty({
		description: "Key for the PNG thumbnail, if generated",
		nullable: true,
	})
	thumbnailKey?: string;

	@ApiProperty()
	createdAt: Date;

	@ApiProperty()
	updatedAt: Date;
}

export class DocumentListItemDto {
	@ApiProperty()
	id: string;

	@ApiProperty({ type: LocaleValidationDto })
	name: LocaleValidationDto;

	@ApiProperty()
	slug: string;

	@ApiProperty({ enum: EDocumentType })
	documentType: string;

	@ApiPropertyOptional({
		description: "Request-form workflow kind when this is a request form",
		nullable: true,
	})
	requestFormType?: string | null;

	@ApiPropertyOptional({
		description:
			"True when the form was submitted to a request-form workflow and is view-only for users",
	})
	isLockedForRequestForm?: boolean;

	@ApiProperty({ nullable: true })
	folderId?: string;

	@ApiProperty({ nullable: true })
	deletedAt?: Date;

	@ApiProperty()
	createdAt: Date;

	@ApiProperty()
	updatedAt: Date;

	@ApiProperty({ nullable: true })
	amharicCreatedAt?: string;

	@ApiProperty({ nullable: true })
	amharicUpdatedAt?: string;

	@ApiProperty({
		description: "Your access role on this document",
		nullable: true,
	})
	myRole?: string;

	@ApiProperty({
		description: "Whether you can download this document",
	})
	canDownload: boolean;

	@ApiPropertyOptional({
		type: LocaleValidationDto,
		description: "Document owner display name",
	})
	ownerName?: LocaleValidationDto;

	@ApiProperty({
		type: [DocumentVersionSummaryDto],
		description: "Latest version only",
	})
	versions: DocumentVersionSummaryDto[];
}

export class DocumentListResponseDto {
	@ApiProperty({ type: [DocumentListItemDto] })
	items: DocumentListItemDto[];

	@ApiProperty()
	count: number;
}

/* ---------- OCR text DTO ---------- */

export class DocumentTextDto {
	@ApiProperty({
		enum: EOcrStatus,
		description: "Current OCR processing status",
	})
	status: string;

	@ApiProperty({
		nullable: true,
		description: "Extracted text — null if OCR has not completed yet",
	})
	text: string | null;
}

/* ---------- Version content DTO ---------- */

export class DocumentVersionContentDto {
	@ApiProperty({
		description: "Raw text content extracted from the document file",
	})
	content: string;
}

/* ---------- Read history DTO ---------- */

export class DocumentReadHistoryItemDto {
	@ApiProperty({ description: "Read event ID" })
	id: string;

	@ApiProperty({ description: "ID of the user who opened the document" })
	userId: string;

	@ApiProperty({
		description: "Employee position ID at the time of access",
		nullable: true,
	})
	employeePositionId?: string;

	@ApiProperty({
		description: "Version that was open at time of access",
		nullable: true,
	})
	documentVersionId?: string;

	@ApiProperty({ description: "When the document was opened (UTC)" })
	createdAt: Date;

	@ApiProperty({
		description: "When the document was opened (Ethiopian calendar)",
		nullable: true,
	})
	amharicCreatedAt?: string;
}

export class DocumentReadHistoryResponseDto {
	@ApiProperty({ type: [DocumentReadHistoryItemDto] })
	items: DocumentReadHistoryItemDto[];

	@ApiProperty({ description: "Total number of read events for this document" })
	count: number;
}

/* ---------- Collaborator list item DTO ---------- */

export class CollaboratorListItemDto {
	@ApiProperty()
	id: string;

	@ApiProperty()
	userId: string;

	@ApiProperty()
	employeePositionId: string;

	@ApiProperty({ enum: EDocumentCollaboratorRole })
	role: string;

	@ApiProperty()
	canDownload: boolean;

	@ApiProperty()
	isActive: boolean;

	@ApiProperty({ nullable: true })
	documentId?: string;

	@ApiProperty({ nullable: true })
	folderId?: string;

	@ApiProperty()
	createdAt: Date;

	@ApiProperty()
	updatedAt: Date;
}

/* ---------- Main Response DTO ---------- */

export class DocumentResponseDto {
	@ApiProperty({ type: LocaleValidationDto })
	name: LocaleValidationDto;

	@ApiProperty()
	slug: string;

	@ApiProperty()
	id: string;

	@ApiProperty()
	organizationId: string;

	@ApiProperty()
	unitId: string;

	@ApiProperty({ enum: EDocumentType })
	documentType: EDocumentType;

	@ApiPropertyOptional({
		description: "Request-form workflow kind",
		nullable: true,
	})
	requestFormType?: string | null;

	@ApiProperty()
	initiatorId: string;

	@ApiProperty()
	isTemplate: boolean;

	@ApiProperty({ type: [DocumentCollaboratorDto] })
	collaborators: DocumentCollaboratorDto[];

	@ApiProperty()
	createdAt: string;

	@ApiProperty({ nullable: true })
	amharicCreatedAt?: string;

	@ApiProperty()
	updatedAt: string;

	@ApiProperty({ nullable: true })
	amharicUpdatedAt?: string;

	@ApiProperty({ type: PresignedUrlDto })
	presignedUrl: PresignedUrlDto;

	@ApiProperty({ type: OnlyOfficeConfigDto, nullable: true })
	onlyOfficeConfig: OnlyOfficeConfigDto | null;

	@ApiProperty({ nullable: true })
	folderId?: string;

	@ApiProperty({ type: PresignedUrlDto, nullable: true })
	presignedForCustomFileUpload?: PresignedUrlDto;
}
