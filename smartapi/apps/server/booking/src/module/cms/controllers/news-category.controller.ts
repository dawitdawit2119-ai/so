import { TEntityCrudOptions } from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller, Get, Param, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { FileCrudController } from "@/so/utils/crud/controllers/file-crud.controller";
import {
	CreateNewsCategoryDto,
	UpdateNewsCategoryDto,
} from "../dtos/news-category.dto";
import { NewsCategory } from "@/so/entities/cms/news-category.entity";
import { NewsCategoryService } from "../services/news-category.service";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";

const options: TEntityCrudOptions = {
	createDto: CreateNewsCategoryDto,
	updateDto: UpdateNewsCategoryDto,
	isFindAllPublic: true,
	isFindPublic: true,
};

@Controller({ path: "news-categories", version: "1" })
@ApiTags("CMS: News Category")
@ApiBearerAuth()
export class NewsCategoryController extends FileCrudController<NewsCategory>(
	options,
) {
	constructor(protected readonly newsCategoryService: NewsCategoryService) {
		super(newsCategoryService);
	}

	@Get("")
	@IsPublic()
	async findAll(query: any) {
		return await this.newsCategoryService.findAll(query);
	}

	@Get("with-presigned")
	@IsPublic()
	async findAllWithPresigned(query: any) {
		return await this.newsCategoryService.findAllWithPresigned(query);
	}
}
