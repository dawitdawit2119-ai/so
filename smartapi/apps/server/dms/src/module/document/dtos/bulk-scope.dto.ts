import { validateDto } from "@/so/utils/crud/dtos/validate.dto";
import { DmsErrors } from "src/util/dms-errors";
import {
	MAX_BULK_ITEMS,
	mergeDocumentIds,
	mergeFolderIds,
	normalizeBulkScopeInput,
	normalizeFolderBulkInput,
	normalizeScopeIds,
} from "src/util/bulk-scope.util";
import { ApiPropertyOptional } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import {
	Allow,
	IsArray,
	IsOptional,
	IsUUID,
	Validate,
	ValidatorConstraint,
	type ValidationArguments,
	type ValidatorConstraintInterface,
} from "class-validator";

function countBulkScopeIds(
	documentIds?: string[],
	folderIds?: string[],
): number {
	return (
		normalizeScopeIds(documentIds).length + normalizeScopeIds(folderIds).length
	);
}

@ValidatorConstraint({ name: "bulkScopeRequired", async: false })
class BulkScopeRequiredConstraint implements ValidatorConstraintInterface {
	validate(_value: unknown, args: ValidationArguments): boolean {
		const object = args.object as BulkScopeDto;
		return countBulkScopeIds(object.documentIds, object.folderIds) >= 1;
	}

	defaultMessage(): string {
		return DmsErrors.SCOPE_DOCUMENT_OR_FOLDER_REQUIRED;
	}
}

@ValidatorConstraint({ name: "bulkScopeLimit", async: false })
class BulkScopeLimitConstraint implements ValidatorConstraintInterface {
	validate(_value: unknown, args: ValidationArguments): boolean {
		const object = args.object as BulkScopeDto;
		return (
			countBulkScopeIds(object.documentIds, object.folderIds) <= MAX_BULK_ITEMS
		);
	}

	defaultMessage(): string {
		return DmsErrors.BULK_ITEM_LIMIT;
	}
}

@ValidatorConstraint({ name: "folderBulkScopeRequired", async: false })
class FolderBulkScopeRequiredConstraint
	implements ValidatorConstraintInterface
{
	validate(_value: unknown, args: ValidationArguments): boolean {
		const object = args.object as FolderBulkScopeDto;
		return normalizeScopeIds(object.folderIds).length >= 1;
	}

	defaultMessage(): string {
		return DmsErrors.SCOPE_FOLDER_REQUIRED;
	}
}

@ValidatorConstraint({ name: "folderBulkScopeLimit", async: false })
class FolderBulkScopeLimitConstraint implements ValidatorConstraintInterface {
	validate(_value: unknown, args: ValidationArguments): boolean {
		const object = args.object as FolderBulkScopeDto;
		return normalizeScopeIds(object.folderIds).length <= MAX_BULK_ITEMS;
	}

	defaultMessage(): string {
		return DmsErrors.BULK_ITEM_LIMIT;
	}
}

/** Mixed document + folder bulk scope (delete, copy/move docs, share, favorites). */
export class BulkScopeDto {
	@ApiPropertyOptional({
		description: "Deprecated — use documentIds instead.",
		deprecated: true,
	})
	@IsOptional()
	@IsUUID("4")
	documentId?: string;

	@ApiPropertyOptional({
		description: "Deprecated — use folderIds instead.",
		deprecated: true,
	})
	@IsOptional()
	@IsUUID("4")
	folderId?: string;

	@ApiPropertyOptional({
		description:
			"Document ID(s) — one UUID or an array. At least one document or folder ID is required.",
		oneOf: [
			{ type: "string", format: "uuid" },
			{ type: "array", items: { type: "string", format: "uuid" } },
		],
	})
	@Transform(({ value, obj }) =>
		mergeDocumentIds({ documentIds: value, documentId: obj?.documentId }),
	)
	@IsOptional()
	@IsArray()
	@IsUUID("4", { each: true })
	documentIds?: string[];

	@ApiPropertyOptional({
		description:
			"Folder ID(s) — one UUID or an array. At least one document or folder ID is required.",
		oneOf: [
			{ type: "string", format: "uuid" },
			{ type: "array", items: { type: "string", format: "uuid" } },
		],
	})
	@Transform(({ value, obj }) =>
		mergeFolderIds({ folderIds: value, folderId: obj?.folderId }),
	)
	@IsOptional()
	@IsArray()
	@IsUUID("4", { each: true })
	folderIds?: string[];

	@Allow()
	@Validate(BulkScopeRequiredConstraint)
	@Validate(BulkScopeLimitConstraint)
	private readonly _bulkScopeCheck?: true;
}

/** Folder-only bulk scope (folder copy/move/delete). */
export class FolderBulkScopeDto {
	@ApiPropertyOptional({
		description: "Deprecated — use folderIds instead.",
		deprecated: true,
	})
	@IsOptional()
	@IsUUID("4")
	folderId?: string;

	@ApiPropertyOptional({
		description:
			"Folder ID(s) — one UUID or an array. At least one folder ID is required.",
		oneOf: [
			{ type: "string", format: "uuid" },
			{ type: "array", items: { type: "string", format: "uuid" } },
		],
	})
	@Transform(({ value, obj }) =>
		mergeFolderIds({ folderIds: value, folderId: obj?.folderId }),
	)
	@IsOptional()
	@IsArray()
	@IsUUID("4", { each: true })
	folderIds?: string[];

	@Allow()
	@Validate(FolderBulkScopeRequiredConstraint)
	@Validate(FolderBulkScopeLimitConstraint)
	private readonly _folderBulkScopeCheck?: true;
}

export function validateBulkScope<T extends object>(
	dtoClass: new () => T,
	input: object,
	normalize: (value: object) => object = normalizeBulkScopeInput,
): T {
	return validateDto(dtoClass, normalize(input));
}

export function validateFolderBulkScope<T extends object>(
	dtoClass: new () => T,
	input: object,
): T {
	return validateBulkScope(dtoClass, input, normalizeFolderBulkInput);
}
