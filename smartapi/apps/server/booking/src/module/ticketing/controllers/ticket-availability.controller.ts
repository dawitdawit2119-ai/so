import { TEntityCrudOptions } from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller, Get, Param, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";
import {
	CreateTicketAvailabilityDto,
	UpdateTicketAvailabilityDto,
} from "../dtos/ticket-availability.dto";
import { TEntityCrudController } from "@/so/utils/crud/controllers/entity-crud.controller";
import { TicketAvailability } from "@/so/entities/ticketing/ticket-availability.entity";
import { TicketAvailabilityService } from "../services/ticket-availability.service";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

const options: TEntityCrudOptions = {
	createDto: CreateTicketAvailabilityDto,
	updateDto: UpdateTicketAvailabilityDto,
	isFindAllPublic: true,
	isFindPublic: true,
};

@Controller({ path: "ticket-availabilities", version: "1" })
@ApiTags("Ticketing: Ticket Availability")
@ApiBearerAuth()
export class TicketAvailabilityController extends TEntityCrudController<TicketAvailability>(
	options,
) {
	constructor(
		protected readonly ticketAvailabilityService: TicketAvailabilityService,
	) {
		super(ticketAvailabilityService);
	}

	@Get("")
	@IsPublic()
	@ApiPaginationQuery()
	async findAll(query: QueryParamsDto<TicketAvailability>) {
		return await this.ticketAvailabilityService.findAll(query);
	}
}
