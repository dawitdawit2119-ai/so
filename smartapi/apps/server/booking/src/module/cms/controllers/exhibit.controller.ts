import { TEntityCrudOptions } from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller, Get, Param, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { FileCrudController } from "@/so/utils/crud/controllers/file-crud.controller";
import { CreateExhibitDto, UpdateExhibitDto } from "../dtos/exhibit.dto";
import { Exhibit } from "@/so/entities/cms/exhibit.entity";
import { ExhibitService } from "../services/exhibit.service";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";

const options: TEntityCrudOptions = {
	createDto: CreateExhibitDto,
	updateDto: UpdateExhibitDto,
	isFindAllPublic: true,
	isFindPublic: true,
};

@Controller({ path: "exhibits", version: "1" })
@ApiTags("CMS: Exhibit")
@ApiBearerAuth()
export class ExhibitController extends FileCrudController<Exhibit>(options) {
	constructor(protected readonly exhibitService: ExhibitService) {
		super(exhibitService);
	}

	@Get("")
	@IsPublic()
	async findAll(query: any) {
		return await this.exhibitService.findAll(query);
	}

	@Get("with-presigned")
	@IsPublic()
	async findAllWithPresigned(query: any) {
		return await this.exhibitService.findAllWithPresigned(query);
	}
}
