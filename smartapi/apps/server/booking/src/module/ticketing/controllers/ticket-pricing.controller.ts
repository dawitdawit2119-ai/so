import { TEntityCrudOptions } from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller, Get, Param, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";
import {
	CreateTicketPricingDto,
	UpdateTicketPricingDto,
} from "../dtos/ticket-pricing.dto";
import { TExtraCrudController } from "@/so/utils/crud/controllers/extra-crud.controller";
import { TicketPricing } from "@/so/entities/ticketing/ticket-pricing.entity";
import { TicketPricingService } from "../services/ticket-pricing.service";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";

const options: TEntityCrudOptions = {
	createDto: CreateTicketPricingDto,
	updateDto: UpdateTicketPricingDto,
	isFindAllPublic: true,
	isFindPublic: true,
};

@Controller({ path: "ticket-pricings", version: "1" })
@ApiTags("Ticketing: Ticket Pricings")
@ApiBearerAuth()
export class TicketPricingController extends TExtraCrudController<TicketPricing>(
	options,
) {
	constructor(protected readonly ticketPricingService: TicketPricingService) {
		super(ticketPricingService);
	}

	@Get("")
	@IsPublic()
	@ApiPaginationQuery()
	async findAllTicketPricings(
		@QueryParams() query: QueryParamsDto<TicketPricing>,
	) {
		return await this.ticketPricingService.findAll(undefined, query);
	}
}
