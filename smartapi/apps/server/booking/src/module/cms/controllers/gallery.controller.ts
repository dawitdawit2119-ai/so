import { TEntityCrudOptions } from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller, Get, Param, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { FileCrudController } from "@/so/utils/crud/controllers/file-crud.controller";
import { CreateGalleryDto, UpdateGalleryDto } from "../dtos/gallery.dto";
import { Gallery } from "@/so/entities/cms/gallery.entity";
import { GalleryService } from "../services/gallery.service";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";

const options: TEntityCrudOptions = {
	createDto: CreateGalleryDto,
	updateDto: UpdateGalleryDto,
	isFindAllPublic: true,
	isFindPublic: true,
};

@Controller({ path: "gallerys", version: "1" })
@ApiTags("CMS: Gallery")
@ApiBearerAuth()
export class GalleryController extends FileCrudController<Gallery>(options) {
	constructor(protected readonly galleryService: GalleryService) {
		super(galleryService);
	}

	@Get("")
	@IsPublic()
	async findAll(query: any) {
		return await this.galleryService.findAll(query);
	}
}
