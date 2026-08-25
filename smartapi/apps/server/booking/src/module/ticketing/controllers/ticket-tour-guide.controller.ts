import { TEntityCrudOptions } from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller, Get } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { FileCrudController } from "@/so/utils/crud/controllers/file-crud.controller";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";
import { TicketTourGuide } from "@/so/entities/ticketing/ticket-tour-guide.entity";
import { TicketTourGuideService } from "../services/ticket-tour-guide.service";
import {
	CreateTicketTourGuideDto,
	UpdateTicketTourGuideDto,
} from "../dtos/ticket-tour-guide.dto";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

const options: TEntityCrudOptions = {
	createDto: CreateTicketTourGuideDto,
	updateDto: UpdateTicketTourGuideDto,
	isFindAllPublic: true,
	isFindPublic: true,
};

@Controller({ path: "ticket-tour-guides", version: "1" })
@ApiTags("Ticketing: Tour Guide")
@ApiBearerAuth()
export class TicketTourGuideController extends FileCrudController<TicketTourGuide>(
	options,
) {
	constructor(
		protected readonly ticketTourGuideService: TicketTourGuideService,
	) {
		super(ticketTourGuideService);
	}

	@Get("")
	@IsPublic()
	@ApiPaginationQuery()
	async findAll(query: QueryParamsDto<TicketTourGuide>) {
		return await this.ticketTourGuideService.findAll(query);
	}
}
