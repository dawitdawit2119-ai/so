import { TEntityCrudOptions } from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller, Get, Param, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { FileCrudController } from "@/so/utils/crud/controllers/file-crud.controller";
import {
	CreateEventCategoryDto,
	UpdateEventCategoryDto,
} from "../dtos/event-category.dto";
import { EventCategory } from "@/so/entities/cms/event-category.entity";
import { EventCategoryService } from "../services/event-category.service";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";

const options: TEntityCrudOptions = {
	createDto: CreateEventCategoryDto,
	updateDto: UpdateEventCategoryDto,
	isFindAllPublic: true,
	isFindPublic: true,
};

@Controller({ path: "event-categories", version: "1" })
@ApiTags("CMS: Event Category")
@ApiBearerAuth()
export class EventCategoryController extends FileCrudController<EventCategory>(
	options,
) {
	constructor(protected readonly eventCategoryService: EventCategoryService) {
		super(eventCategoryService);
	}

	@Get("")
	@IsPublic()
	async findAll(query: any) {
		return await this.eventCategoryService.findAll(query);
	}
}
