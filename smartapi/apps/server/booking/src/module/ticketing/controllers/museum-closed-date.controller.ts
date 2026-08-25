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
	CreateMuseumClosedDateDto,
	MuseumClosedDateQueryDto,
	MuseumClosedDateResponseDto,
	UpdateMuseumClosedDateDto,
} from "../dtos/museum-closed-date.dto";
import { TEntityCrudController } from "@/so/utils/crud/controllers/entity-crud.controller";
import { MuseumClosedDate } from "@/so/entities/ticketing/museum-closed-date.entity";
import { MuseumClosedDateService } from "../services/museum-closed-date.service";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";

const options: TEntityCrudOptions = {
	createDto: CreateMuseumClosedDateDto,
	updateDto: UpdateMuseumClosedDateDto,
	isFindAllPublic: true,
	isFindPublic: true,
};

@Controller({ path: "museum-closed-dates", version: "1" })
@ApiTags("Ticketing: Museum Closed Date")
@ApiBearerAuth()
export class MuseumClosedDateController extends TEntityCrudController<MuseumClosedDate>(
	options,
) {
	constructor(
		protected readonly museumClosedDateService: MuseumClosedDateService,
	) {
		super(museumClosedDateService);
	}

	@Get("")
	@IsPublic()
	@ApiPaginationQuery()
	@ApiOkResponse({ type: [MuseumClosedDateResponseDto] })
	async findAll(@Query() query: MuseumClosedDateQueryDto) {
		return await this.museumClosedDateService.findAll(query);
	}
}
