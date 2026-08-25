import { TEntityCrudOptions } from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller, Get, Param, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { FileCrudController } from "@/so/utils/crud/controllers/file-crud.controller";
import { CreateEventDto, UpdateEventDto } from "../dtos/event.dto";
import { Event } from "@/so/entities/cms/event.entity";
import { EventService } from "../services/event.service";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";

const options: TEntityCrudOptions = {
	createDto: CreateEventDto,
	updateDto: UpdateEventDto,
	isFindAllPublic: true,
	isFindPublic: true,
};

@Controller({ path: "events", version: "1" })
@ApiTags("CMS: Event")
@ApiBearerAuth()
export class EventController extends FileCrudController<Event>(options) {
	constructor(protected readonly eventService: EventService) {
		super(eventService);
	}

	@Get("")
	@IsPublic()
	async findAll(query: any) {
		return await this.eventService.findAll(query);
	}
}
