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
	CreateResearcherDto,
	UpdateResearcherDto,
} from "../dtos/researcher.dto";
import { TEntityCrudController } from "@/so/utils/crud/controllers/entity-crud.controller";
import { Researcher } from "@/so/entities/ticketing/researcher.entity";
import { ResearcherService } from "../services/researcher.service";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

const options: TEntityCrudOptions = {
	createDto: CreateResearcherDto,
	updateDto: UpdateResearcherDto,
};

@Controller({ path: "researchers", version: "1" })
@ApiTags("Ticketing: Researcher")
@ApiBearerAuth()
export class ResearcherController extends TEntityCrudController<Researcher>(
	options,
) {
	constructor(protected readonly ResearcherService: ResearcherService) {
		super(ResearcherService);
	}
}
