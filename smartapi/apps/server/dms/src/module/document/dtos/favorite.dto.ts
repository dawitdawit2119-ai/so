import { MinioFileOptions } from "@/so/modules/minio/minio.type";
import { EDocumentType } from "@/so/modules/only-office/only-office.type";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { IsBoolean, IsEnum, IsOptional } from "class-validator";
import { normalizeDocumentType } from "src/util/dms-document-type.util";
import { BulkScopeDto } from "./bulk-scope.dto";

export class FilterFavoritesDto {
	@ApiProperty({
		description:
			"Filter document favourites by document type (see EDocumentType)",
		required: false,
		enum: EDocumentType,
	})
	@Transform(({ value }) => normalizeDocumentType(value))
	@IsEnum(EDocumentType)
	@IsOptional()
	documentType?: EDocumentType;

	@ApiProperty({
		description:
			"Include favourites whose document or folder was archived or deleted",
		required: false,
		default: false,
	})
	@IsOptional()
	@IsBoolean()
	@Transform(({ value }) => value === true || value === "true")
	includeUnavailable?: boolean;
}

export class FavoriteDto extends BulkScopeDto {}

export class CreateFavoriteDto extends FavoriteDto {}

export class BulkRemoveFavoritesDto extends BulkScopeDto {}

export class UpdateFavoriteDto extends BulkScopeDto {}

export class FavoriteDocumentSummaryDto {
	@ApiProperty()
	id: string;

	@ApiProperty({ type: LocaleValidationDto })
	name: LocaleValidationDto;

	@ApiProperty()
	slug: string;

	@ApiPropertyOptional({ enum: EDocumentType })
	documentType?: EDocumentType;

	@ApiPropertyOptional()
	documentVersionId?: string;

	@ApiPropertyOptional()
	fileInfo?: MinioFileOptions;
}

export class FavoriteFolderSummaryDto {
	@ApiProperty()
	id: string;

	@ApiProperty({ type: LocaleValidationDto })
	name: LocaleValidationDto;

	@ApiProperty()
	slug: string;

	@ApiPropertyOptional()
	parentId?: string | null;
}

export class FavoriteListItemDto {
	@ApiProperty()
	id: string;

	@ApiProperty()
	createdAt: Date;

	@ApiProperty()
	updatedAt: Date;

	@ApiPropertyOptional()
	amharicCreatedAt?: string;

	@ApiPropertyOptional()
	amharicUpdatedAt?: string;

	@ApiProperty()
	employeePositionId: string;

	@ApiProperty()
	userId: string;

	@ApiPropertyOptional()
	documentId?: string | null;

	@ApiPropertyOptional()
	folderId?: string | null;

	@ApiProperty({
		description:
			"False when the favourited document or folder was archived or deleted",
	})
	isAvailable: boolean;

	@ApiPropertyOptional({ type: FavoriteDocumentSummaryDto })
	document?: FavoriteDocumentSummaryDto | null;

	@ApiPropertyOptional({ type: FavoriteFolderSummaryDto })
	folder?: FavoriteFolderSummaryDto | null;
}

export class FavoriteListResponseDto {
	@ApiProperty({
		description: "Total favourite rows for the user (includes unavailable)",
	})
	count: number;

	@ApiProperty({
		description:
			"Favourites whose document or folder still exists and is not archived (matches /reports/my-activity favoriteCount)",
	})
	availableCount: number;

	@ApiProperty({ type: [FavoriteListItemDto] })
	items: FavoriteListItemDto[];
}
