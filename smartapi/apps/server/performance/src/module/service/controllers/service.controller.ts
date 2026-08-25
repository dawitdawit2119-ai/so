import {
	TEntityCrudOptions,
	TExtraCrudController,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller, Get, Param, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { Service } from "@/so/entities/performance/service/service.entity";
import { ServiceService } from "../services/service.service";
import {
	ServiceParamsDto,
	ServiceRequestDto,
} from "../dtos/request/service.dto";
import { ServiceResponseDto } from "../dtos/response/service.dto";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";

const options: TEntityCrudOptions = {
	createDto: ServiceRequestDto,
	updateDto: ServiceRequestDto,
	responseDto: ServiceResponseDto,
};

@Controller("services")
@ApiTags("Services")
@ApiBearerAuth()
export class ServiceController extends TExtraCrudController<Service>(options) {
	constructor(protected readonly serviceService: ServiceService) {
		super(serviceService);
	}

	@Get("/list/:id")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async findAll(@Param() param: IdParamDto, @Query() query: ServiceParamsDto) {
		return await this.serviceService.findAll(param.id, query);
	}
}
