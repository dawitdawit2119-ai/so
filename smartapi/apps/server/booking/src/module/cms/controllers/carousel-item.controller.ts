import { TEntityCrudOptions } from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller, Get, Param, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { FileCrudController } from "@/so/utils/crud/controllers/file-crud.controller";
import {
	CreateCarouselItemDto,
	UpdateCarouselItemDto,
} from "../dtos/carousel-item.dto";
import { CarouselItem } from "@/so/entities/cms/carousel-item.entity";
import { CarouselItemService } from "../services/carousel-item.service";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";

const options: TEntityCrudOptions = {
	createDto: CreateCarouselItemDto,
	updateDto: UpdateCarouselItemDto,
	isFindAllPublic: true,
	isFindPublic: true,
};

@Controller({ path: "carousel-items", version: "1" })
@ApiTags("CMS: Carousel Item")
@ApiBearerAuth()
export class CarouselItemController extends FileCrudController<CarouselItem>(
	options,
) {
	constructor(protected readonly carouselItemService: CarouselItemService) {
		super(carouselItemService);
	}

	@Get("")
	@IsPublic()
	async findAll(query: any) {
		return await this.carouselItemService.findAll(query);
	}
}
