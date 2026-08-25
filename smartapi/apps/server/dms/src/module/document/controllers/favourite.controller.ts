import { FavoriteDocument } from "@/so/entities/dms/document/favorite.entity";
import { EDocumentType } from "@/so/modules/only-office/only-office.type";
import {
	TEntityCrudController,
	type TEntityCrudOptions,
} from "@/so/utils/crud/controllers/entity-crud.controller";
import { Controller, Get, Post, Body, Query } from "@nestjs/common";
import {
	ApiBearerAuth,
	ApiBody,
	ApiCreatedResponse,
	ApiOkResponse,
	ApiQuery,
	ApiTags,
} from "@nestjs/swagger";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import type { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { validateBulkScope } from "../dtos/bulk-scope.dto";
import {
	CreateFavoriteDto,
	FilterFavoritesDto,
	FavoriteListResponseDto,
	UpdateFavoriteDto,
	BulkRemoveFavoritesDto,
} from "../dtos/favorite.dto";
import { FavoriteService } from "../services/favorite.service";
import { ActivityAudit } from "@/so/modules/mezgeb";

const options: TEntityCrudOptions = {
	activityAudit: { objectType: "FavoriteDocument" },
	createDto: CreateFavoriteDto,
	updateDto: UpdateFavoriteDto,
};

@Controller({ path: "favorites", version: "1" })
@ApiTags("Favorites")
@ApiBearerAuth()
export class FavoriteController extends TEntityCrudController<FavoriteDocument>(
	options,
) {
	constructor(private readonly favoriteService: FavoriteService) {
		super(favoriteService);
	}

	@Get()
	@ApiPaginationQuery()
	@ApiQuery({
		name: "documentType",
		required: false,
		enum: Object.values(EDocumentType),
		description: "Filter document favourites by type",
	})
	@ApiQuery({
		name: "includeUnavailable",
		required: false,
		type: Boolean,
		description:
			"Include favourites whose document or folder was archived or deleted (default false)",
	})
	@ApiOkResponse({ type: FavoriteListResponseDto })
	async findAll(
		@QueryParams() query: QueryParamsDto<FavoriteDocument>,
		@Query() filter: FilterFavoritesDto,
		@CurrentUser() user: TCurrentUser,
	): Promise<FavoriteListResponseDto> {
		return this.favoriteService.findAllEnriched(query, filter, user);
	}

	@Post()
	@ApiBody({ type: CreateFavoriteDto })
	@ApiCreatedResponse({
		description:
			"Favourites created for each documentIds/folderIds entry (one UUID string or array)",
		type: [FavoriteDocument],
	})
	@ActivityAudit({
		objectType: "FavoriteDocument",
		eventType: "favorite_document.created",
	})
	async create(
		@Body() itemData: CreateFavoriteDto,
		@CurrentUser() user: TCurrentUser,
	) {
		const validated = validateBulkScope(CreateFavoriteDto, itemData);
		return this.favoriteService.create(validated, user);
	}

	@Post("bulk-delete")
	@ApiBody({ type: BulkRemoveFavoritesDto })
	@ApiOkResponse({
		description: "Number of favourites removed for the given scopes",
		schema: {
			type: "object",
			properties: {
				removedCount: { type: "number" },
			},
		},
	})
	@ActivityAudit({
		objectType: "FavoriteDocument",
		eventType: "favorite_document.bulk_removed",
	})
	async bulkRemove(
		@Body() body: BulkRemoveFavoritesDto,
		@CurrentUser() user: TCurrentUser,
	) {
		const validated = validateBulkScope(BulkRemoveFavoritesDto, body);
		return this.favoriteService.bulkRemoveByScope(validated, user);
	}
}
