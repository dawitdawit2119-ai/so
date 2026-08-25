import { TEntityCrudOptions } from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller, Get, Param, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";
import {
	CreateTicketCategoryDto,
	UpdateTicketCategoryDto,
} from "../dtos/ticket-category.dto";
import { TEntityCrudController } from "@/so/utils/crud/controllers/entity-crud.controller";
import { TicketCategory } from "@/so/entities/ticketing/ticket-category.entity";
import { TicketCategoryService } from "../services/ticket-category.service";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

const options: TEntityCrudOptions = {
	createDto: CreateTicketCategoryDto,
	updateDto: UpdateTicketCategoryDto,
	isFindAllPublic: true,
	isFindPublic: true,
};

@Controller({ path: "ticket-categories", version: "1" })
@ApiTags("Ticketing: Ticket Category")
@ApiBearerAuth()
export class TicketCategoryController extends TEntityCrudController<TicketCategory>(
	options,
) {
	constructor(protected readonly ticketCategoryService: TicketCategoryService) {
		super(ticketCategoryService);
	}

	@Get("")
	@IsPublic()
	@ApiPaginationQuery()
	async findAll(query: QueryParamsDto<TicketCategory>) {
		return await this.ticketCategoryService.findAll(query);
	}
}
