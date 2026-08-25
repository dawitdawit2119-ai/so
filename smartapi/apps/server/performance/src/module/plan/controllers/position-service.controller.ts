import { TRelationCrudController } from "@/so/utils/crud/controllers/relation-crud.controller";
import { Controller, Get, Param, Query, UseGuards } from "@nestjs/common";
import { ApiParam, ApiTags } from "@nestjs/swagger";
import { PositionServiceService } from "../services/position-service.service";
import { PositionService } from "@/so/entities/performance/plan/position-service.entity";
import { Position } from "@/so/entities/iam/organization-structure/position.entity";
import { Service } from "@/so/entities/performance/service/service.entity";
import { PositionServiceRequestDto } from "../dtos/request/position-service.dto";
import { TEntityCrudOptions } from "@/so/utils/crud/controllers/extra-crud.controller";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";

const options: TEntityCrudOptions = {
	createDto: PositionServiceRequestDto,
	updateDto: PositionServiceRequestDto,
};

@Controller({ path: "position-services", version: "1" })
@ApiTags("Position Services")
export class PositionServiceController extends TRelationCrudController<
	PositionService,
	Position,
	Service
>() {
	constructor(private readonly positionService: PositionServiceService) {
		super(positionService);
	}

	@Get("/position/:id")
	@UseGuards(PermissionGuard(options?.findPermission))
	@ApiPaginationQuery()
	async getServiceByPositionId(
		@Param() dto: IdParamDto,
		@Query() query: QueryParamsDto<PositionService>,
	) {
		return await this.positionService.getServiceByPositionId(dto.id, query);
	}
}
