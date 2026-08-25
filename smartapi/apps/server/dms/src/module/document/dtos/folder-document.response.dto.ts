import { MinioFileOptions } from "@/so/modules/minio/minio.type";
import {
	EDocumentCollaboratorRole,
	EDocumentType,
} from "@/so/modules/only-office/only-office.type";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ApiProperty } from "@nestjs/swagger";

export class FolderDocumentResponseDto {
	@ApiProperty({ description: "Unique ID" })
	id: string;

	@ApiProperty({ type: LocaleValidationDto, description: "Localized name" })
	name: LocaleValidationDto;

	@ApiProperty({ description: "Unique slug" })
	slug: string;

	@ApiProperty({ description: "Type of item", enum: ["folder", "document"] })
	type: "folder" | "document";

	@ApiProperty({ description: "Creation date" })
	createdAt: Date;

	@ApiProperty({ description: "Last update date" })
	updatedAt: Date;

	@ApiProperty({ description: "Date the item was archived", required: false })
	deletedAt?: Date;

	@ApiProperty({ description: "Document version ID", required: false })
	documentVersionId?: string;

	@ApiProperty()
	fileInfo?: MinioFileOptions;

	// Folder specific
	@ApiProperty({ description: "Parent folder ID", required: false })
	parentId?: string;

	// Document specific
	@ApiProperty({
		description: "Document type",
		enum: EDocumentType,
		required: false,
	})
	documentType?: EDocumentType;

	@ApiProperty({
		description: "Request-form workflow kind when this is a request form",
		required: false,
		nullable: true,
	})
	requestFormType?: string | null;

	@ApiProperty({
		description:
			"True when submitted to a request-form workflow (view-only in OnlyOffice)",
		required: false,
	})
	isLockedForRequestForm?: boolean;

	@ApiProperty({
		description: "Folder ID where document is located",
		required: false,
	})
	folderId?: string;

	@ApiProperty({
		description: "Name of the document owner",
		required: false,
	})
	ownerName?: string;

	@ApiProperty({
		description: "Your access role on this shared item",
		enum: EDocumentCollaboratorRole,
		required: false,
	})
	myRole?: EDocumentCollaboratorRole;

	@ApiProperty({
		description: "If the current user can download the document",
		required: false,
	})
	canDownload?: boolean;

	@ApiProperty({
		description: "If the current user can edit the document",
		required: false,
	})
	canEdit?: boolean;

	@ApiProperty({
		description: "If the current user can share the document",
		required: false,
	})
	canShare?: boolean;
}

export class FolderDocumentListResponseDto {
	@ApiProperty({ description: "Total count of items" })
	count: number;

	@ApiProperty({
		type: [FolderDocumentResponseDto],
		description: "List of folder/document items",
	})
	items: FolderDocumentResponseDto[];
}
