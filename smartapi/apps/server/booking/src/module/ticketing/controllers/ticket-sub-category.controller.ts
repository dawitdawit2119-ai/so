import { TEntityCrudOptions } from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller, Get, Param, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";
import {
	CreateTicketSubCategoryDto,
	UpdateTicketSubCategoryDto,
} from "../dtos/ticket-sub-category.dto";
import { TExtraCrudController } from "@/so/utils/crud/controllers/extra-crud.controller";
import { TicketSubCategory } from "@/so/entities/ticketing/ticket-sub-category.entity";
import { TicketSubCategoryService } from "../services/ticket-sub-category.service";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";

const options: TEntityCrudOptions = {
	createDto: CreateTicketSubCategoryDto,
	updateDto: UpdateTicketSubCategoryDto,
	isFindAllPublic: true,
	isFindPublic: true,
};

@Controller({ path: "ticket-sub-categories", version: "1" })
@ApiTags("Ticketing: Ticket Sub Category")
@ApiBearerAuth()
export class TicketSubCategoryController extends TExtraCrudController<TicketSubCategory>(
	options,
) {
	constructor(
		protected readonly ticketSubCategoryService: TicketSubCategoryService,
	) {
		super(ticketSubCategoryService);
	}

	@Get("/list/:id")
	@IsPublic()
	@ApiPaginationQuery()
	async findAll(
		@Param() param: IdParamDto,
		@QueryParams() query: QueryParamsDto<TicketSubCategory>,
	) {
		return await this.ticketSubCategoryService.findAll(param.id, query);
	}
}
