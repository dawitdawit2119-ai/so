import {
	EDocumentCollaboratorRole,
	EDocumentType,
	EInvitationDocumentCollaboratorRole,
} from "@/so/modules/only-office/only-office.type";
import { MinioFileOptions } from "@/so/modules/minio/minio.type";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
	ArrayMinSize,
	IsArray,
	IsBoolean,
	IsEnum,
	IsNotEmpty,
	IsOptional,
	IsString,
	IsUUID,
	ValidateNested,
} from "class-validator";
import { BulkScopeDto } from "./bulk-scope.dto";

export class FilterDocumentCollaboratorDto {
	@ApiPropertyOptional({
		description: "Filter by collaborator role (OWNER, EDITOR, VIEWER)",
		enum: EDocumentCollaboratorRole,
	})
	@IsEnum(EDocumentCollaboratorRole)
	@IsOptional()
	role?: EDocumentCollaboratorRole;

	@ApiPropertyOptional({
		description: "Filter by specific document ID",
	})
	@IsUUID()
	@IsOptional()
	documentId?: string;

	@ApiPropertyOptional({
		description: "Filter by specific folder ID",
	})
	@IsUUID()
	@IsOptional()
	folderId?: string;
}

export class DocumentCollaboratorDto extends BulkScopeDto {
	@ApiProperty({ description: "Employee position ID" })
	@IsString()
	@IsNotEmpty()
	employeePositionId: string;

	@ApiProperty({
		description: "Collaborator role",
		enum: EDocumentCollaboratorRole,
	})
	@IsEnum(EInvitationDocumentCollaboratorRole)
	@IsNotEmpty()
	role: EInvitationDocumentCollaboratorRole;

	@ApiPropertyOptional({
		description: "Whether the collaborator can download the file",
	})
	@IsOptional()
	canDownload?: boolean;

	userId?: string;
}

export class CreateDocumentCollaboratorDto extends DocumentCollaboratorDto {}

export class UpdateDocumentCollaboratorDto {
	@ApiProperty({ description: "Employee position ID", required: false })
	@IsString()
	@IsOptional()
	employeePositionId?: string;

	@ApiProperty({
		description: "Collaborator role",
		enum: EDocumentCollaboratorRole,
		required: false,
	})
	@IsEnum(EDocumentCollaboratorRole)
	@IsOptional()
	role?: EDocumentCollaboratorRole;

	@ApiProperty({
		description:
			"Whether this collaborator is allowed to download the document",
		required: false,
	})
	@IsBoolean()
	@IsOptional()
	canDownload?: boolean;
}

export class BulkDocumentCollaboratorDto {
	@ApiProperty({ description: "Employee position ID" })
	@IsString()
	@IsNotEmpty()
	employeePositionId: string;

	@ApiProperty({
		description: "Collaborator role",
		enum: EInvitationDocumentCollaboratorRole,
	})
	@IsEnum(EInvitationDocumentCollaboratorRole)
	@IsNotEmpty()
	role: EInvitationDocumentCollaboratorRole;

	@ApiProperty({
		description: "Whether this collaborator can download the document",
		required: false,
		default: true,
	})
	@IsBoolean()
	@IsOptional()
	canDownload?: boolean;
}

export class BulkCreateDocumentCollaboratorsDto extends BulkScopeDto {
	@ApiProperty({
		description: "List of document collaborators",
		type: [BulkDocumentCollaboratorDto],
	})
	@IsNotEmpty({ each: true })
	@ValidateNested({ each: true })
	@Type(() => BulkDocumentCollaboratorDto)
	collaborators: BulkDocumentCollaboratorDto[];
}

/** Shared fields for document/folder group share requests. */
export class ShareGroupBaseDto extends BulkScopeDto {
	@ApiProperty({
		description: "Access role for all resolved members",
		enum: EInvitationDocumentCollaboratorRole,
	})
	@IsEnum(EInvitationDocumentCollaboratorRole)
	@IsNotEmpty()
	role: EInvitationDocumentCollaboratorRole;

	@ApiPropertyOptional({
		description: "Whether shared members can download the file",
		default: true,
	})
	@IsBoolean()
	@IsOptional()
	canDownload?: boolean;
}

export class ShareWithUnitDto extends ShareGroupBaseDto {
	@ApiProperty({
		description:
			"IAM unit id for the organizational branch — includes members in this unit and all nested sub-units",
	})
	@IsUUID()
	@IsNotEmpty()
	organizationUnitId: string;
}

export class ShareWithDepartmentsDto extends ShareGroupBaseDto {
	@ApiPropertyOptional({
		description:
			"Department position IDs from GET /api/v1/positions/hierarchy/:unitId (preferred)",
		type: [String],
	})
	@IsArray()
	@ArrayMinSize(1)
	@IsUUID("4", { each: true })
	@IsOptional()
	departmentIds?: string[];

	/** @deprecated Use departmentIds */
	@ApiPropertyOptional({
		description:
			"Single department position id (use departmentIds array instead)",
		deprecated: true,
	})
	@IsUUID()
	@IsOptional()
	departmentId?: string;
}

export class ShareWithPositionsDto extends ShareGroupBaseDto {
	@ApiPropertyOptional({
		description:
			"Single IAM position type id (field name positionId for API compatibility) — shares with all employees whose position has this type",
	})
	@IsUUID()
	@IsOptional()
	positionId?: string;

	@ApiPropertyOptional({
		description:
			"Multiple IAM position type ids (field name positionIds for API compatibility)",
		type: [String],
	})
	@IsArray()
	@ArrayMinSize(1)
	@IsUUID("4", { each: true })
	@IsOptional()
	positionIds?: string[];
}

export class ShareWithTeamDto extends ShareGroupBaseDto {
	@ApiProperty({
		description:
			"IAM unit id of the parent organizational unit that owns the team",
	})
	@IsUUID()
	@IsNotEmpty()
	parentOrganizationUnitId: string;

	@ApiProperty({
		description:
			"IAM unit id of the team (must be a direct sub-unit of parentOrganizationUnitId)",
	})
	@IsUUID()
	@IsNotEmpty()
	teamId: string;
}

export class SharedUnitResponseDto {
	@ApiProperty()
	id: string;

	@ApiPropertyOptional({ description: "Shared document id" })
	documentId?: string;

	@ApiPropertyOptional({ description: "Shared folder id" })
	folderId?: string;

	@ApiProperty()
	organizationUnitId: string;

	@ApiProperty()
	role: EDocumentCollaboratorRole;

	@ApiProperty()
	canDownload: boolean;

	@ApiPropertyOptional()
	organizationUnit?: {
		id: string;
		name: LocaleValidationDto;
	};
}

export enum EMyShareRecipientType {
	EMPLOYEE = "employee",
	UNIT = "unit",
	DEPARTMENT = "department",
	POSITION = "position",
	TEAM = "team",
}

export enum EMyShareSource {
	EMPLOYEE = "employee",
	GROUP = "group",
}

export enum EMyShareItemType {
	DOCUMENT = "document",
	FOLDER = "folder",
}

export class FilterMySharesDto {
	@ApiPropertyOptional({
		description:
			"Filter by recipient type (employee, unit, department, position, team)",
		enum: EMyShareRecipientType,
	})
	@IsEnum(EMyShareRecipientType)
	@IsOptional()
	recipientType?: EMyShareRecipientType;

	@ApiPropertyOptional({
		description: "Filter by shared item type",
		enum: EMyShareItemType,
	})
	@IsEnum(EMyShareItemType)
	@IsOptional()
	itemType?: EMyShareItemType;

	@ApiPropertyOptional({
		description: "Filter by document or folder name (English or Amharic)",
	})
	@IsString()
	@IsOptional()
	name?: string;
}

export class MyShareItemDto {
	@ApiProperty({ description: "Share row id (employee or group share)" })
	id: string;

	@ApiProperty({
		description: "Whether this row is an employee or group share",
		enum: EMyShareSource,
	})
	shareSource: EMyShareSource;

	@ApiProperty({
		description: "Recipient type",
		enum: EMyShareRecipientType,
	})
	recipientType: EMyShareRecipientType;

	@ApiPropertyOptional({ description: "Employee, unit, or department id" })
	recipientId?: string;

	@ApiProperty({
		description: "Display name of the employee, unit, or department",
	})
	recipientName: LocaleValidationDto | string;

	@ApiPropertyOptional({ description: "Shared document id" })
	documentId?: string;

	@ApiPropertyOptional({ description: "Shared folder id" })
	folderId?: string;

	@ApiProperty({ enum: EMyShareItemType })
	itemType: EMyShareItemType;

	@ApiProperty({ description: "Shared document or folder name" })
	itemName: LocaleValidationDto;

	@ApiPropertyOptional({
		description: "Name of the document or folder owner",
		type: LocaleValidationDto,
	})
	ownerName?: LocaleValidationDto;

	@ApiPropertyOptional({ description: "Shared document or folder slug" })
	itemSlug?: string;

	@ApiProperty({ enum: EDocumentCollaboratorRole })
	role: EDocumentCollaboratorRole;

	@ApiProperty({ description: "Whether the recipient can download the file" })
	canDownload: boolean;

	@ApiProperty({ description: "When the item was shared" })
	sharedAt: Date;

	@ApiPropertyOptional({
		description: "Document type (documents only)",
		enum: EDocumentType,
	})
	documentType?: EDocumentType;

	@ApiPropertyOptional({
		description: "Latest document version id (documents only)",
	})
	documentVersionId?: string;

	@ApiPropertyOptional({
		description: "Latest version file metadata (documents only)",
	})
	fileInfo?: MinioFileOptions;

	@ApiPropertyOptional({
		description: "Alias of itemName for file-browser UIs",
		type: LocaleValidationDto,
	})
	name?: LocaleValidationDto;

	@ApiPropertyOptional({
		description: "Alias of itemSlug for file-browser UIs",
	})
	slug?: string;

	@ApiPropertyOptional({
		description: "Alias of itemType for file-browser UIs",
		enum: EMyShareItemType,
	})
	type?: EMyShareItemType;
}

export class UpdateMyShareDto {
	@ApiProperty({
		description: "Share row type returned from GET /my-shares",
		enum: EMyShareSource,
	})
	@IsEnum(EMyShareSource)
	@IsNotEmpty()
	shareSource: EMyShareSource;

	@ApiPropertyOptional({
		description: "Access role (view or edit)",
		enum: EInvitationDocumentCollaboratorRole,
	})
	@IsEnum(EInvitationDocumentCollaboratorRole)
	@IsOptional()
	role?: EInvitationDocumentCollaboratorRole;

	@ApiPropertyOptional({
		description: "Whether the recipient can download the file",
	})
	@IsBoolean()
	@IsOptional()
	canDownload?: boolean;
}

export class SharedDepartmentResponseDto {
	@ApiProperty()
	id: string;

	@ApiPropertyOptional({ description: "Shared document id" })
	documentId?: string;

	@ApiPropertyOptional({ description: "Shared folder id" })
	folderId?: string;

	@ApiProperty({
		description: "IAM position id shared as a department",
	})
	departmentId: string;

	@ApiProperty()
	role: EDocumentCollaboratorRole;

	@ApiProperty()
	canDownload: boolean;

	@ApiPropertyOptional()
	department?: {
		id: string;
		name: LocaleValidationDto;
	};
}

export class SharedPositionResponseDto {
	@ApiProperty()
	id: string;

	@ApiPropertyOptional({ description: "Shared document id" })
	documentId?: string;

	@ApiPropertyOptional({ description: "Shared folder id" })
	folderId?: string;

	@ApiProperty({
		description:
			"IAM position type id (field name positionId for API compatibility)",
	})
	positionId: string;

	@ApiProperty()
	role: EDocumentCollaboratorRole;

	@ApiProperty()
	canDownload: boolean;

	@ApiPropertyOptional({
		description: "Shared position type metadata",
	})
	position?: {
		id: string;
		name: LocaleValidationDto;
	};
}
