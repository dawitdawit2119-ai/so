import { TEntityCrudOptions } from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller, Get, Param, Query, UseGuards } from "@nestjs/common";
import {
	ApiBearerAuth,
	ApiOkResponse,
	ApiQuery,
	ApiTags,
} from "@nestjs/swagger";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";
import {
	CreateAssetClassificationDto,
	UpdateAssetClassificationDto,
} from "../dtos/asset-classification.dto";
import { TEntityCrudController } from "@/so/utils/crud/controllers/entity-crud.controller";
import { AssetClassification } from "@/so/entities/ticketing/asset-classification.entity";
import { AssetClassificationService } from "../services/asset-classification.service";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

const options: TEntityCrudOptions = {
	createDto: CreateAssetClassificationDto,
	updateDto: UpdateAssetClassificationDto,
	isFindAllPublic: true,
	isFindPublic: true,
};

@Controller({ path: "asset-classifications", version: "1" })
@ApiTags("Ticketing: Asset Classification")
@ApiBearerAuth()
export class AssetClassificationController extends TEntityCrudController<AssetClassification>(
	options,
) {
	constructor(
		protected readonly assetClassificationService: AssetClassificationService,
	) {
		super(assetClassificationService);
	}

	@Get("")
	@IsPublic()
	@ApiPaginationQuery()
	async findAll(query: QueryParamsDto<AssetClassification>) {
		return await this.assetClassificationService.findAll(query);
	}
}
