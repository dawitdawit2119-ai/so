import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
	IsBoolean,
	IsInt,
	IsNotEmpty,
	IsNotEmptyObject,
	IsOptional,
	IsString,
	IsUUID,
	Min,
	ValidateNested,
} from "class-validator";
import { FolderBulkScopeDto, validateFolderBulkScope } from "./bulk-scope.dto";

export class FolderDto {
	@ApiProperty({
		type: LocaleValidationDto,
		description: "Localized name of the folder",
	})
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	@IsNotEmpty()
	name: LocaleValidationDto;

	@ApiProperty({
		description: "Unique slug of the folder (per organization)",
	})
	@IsString()
	@IsNotEmpty()
	slug: string;

	@ApiProperty({
		description: "Parent folder ID (null for root folders)",
		required: false,
	})
	@IsUUID()
	@IsOptional()
	parentId?: string;

	organizationId: string;
	unitId: string;
	tenantId?: string;
}

export class CreateFolderDto extends FolderDto {}

export class UpdateFolderDto {
	@ApiProperty({
		type: LocaleValidationDto,
		description: "Localized name of the folder",
		required: false,
	})
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	@IsOptional()
	name?: LocaleValidationDto;

	@ApiProperty({
		description: "Unique slug of the folder",
		required: false,
	})
	@IsString()
	@IsOptional()
	slug?: string;

	@ApiProperty({
		description: "Parent folder ID",
		required: false,
	})
	@IsUUID()
	@IsOptional()
	parentId?: string;

	@ApiProperty({
		description: "Organization ID",
		required: false,
	})
	@IsUUID()
	@IsOptional()
	organizationId?: string;

	@ApiProperty({
		description: "Unit ID",
		required: false,
	})
	@IsUUID()
	@IsOptional()
	unitId?: string;

	@ApiProperty({
		description: "Whether the folder is active",
		required: false,
	})
	@IsBoolean()
	@IsOptional()
	isActive?: boolean;

	@ApiProperty({
		description: "Folder ordering index",
		required: false,
	})
	@IsInt()
	@Min(0)
	@IsOptional()
	sortOrder?: number;
}

export class RenameFolderDto {
	@ApiProperty({
		type: LocaleValidationDto,
		description: "Localized name of the folder",
		required: false,
	})
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	@IsNotEmptyObject()
	name?: LocaleValidationDto;

	@ApiProperty({ description: "Folder ID" })
	@IsString()
	@IsNotEmpty()
	folderId: string;
}

export class CopyFolderDto extends FolderBulkScopeDto {
	@ApiPropertyOptional({
		description: "Destination folder (omit for root). Alias: parentId.",
	})
	@IsUUID()
	@IsOptional()
	destinationFolderId?: string;

	@ApiPropertyOptional({
		description: "Deprecated — use destinationFolderId instead.",
		deprecated: true,
	})
	@IsUUID()
	@IsOptional()
	parentId?: string;
}

export type MoveFolderDto = CopyFolderDto;

export class BulkSoftDeleteFoldersDto extends FolderBulkScopeDto {}

export function validateCopyFolderDto(itemData: object): CopyFolderDto {
	return validateFolderBulkScope(CopyFolderDto, itemData);
}
