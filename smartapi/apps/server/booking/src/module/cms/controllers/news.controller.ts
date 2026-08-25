import { TEntityCrudOptions } from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller, Get, Param, Patch, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiBody, ApiTags } from "@nestjs/swagger";
import { FileCrudController } from "@/so/utils/crud/controllers/file-crud.controller";
import { CreateNewsDto, UpdateNewsDto } from "../dtos/news.dto";
import { News } from "@/so/entities/cms/news.entity";
import { NewsService } from "../services/news.service";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";

const options: TEntityCrudOptions = {
	createDto: CreateNewsDto,
	updateDto: UpdateNewsDto,
	isFindAllPublic: true,
	isFindPublic: true,
};

@Controller({ path: "news", version: "1" })
@ApiTags("CMS: News")
@ApiBearerAuth()
export class NewsController extends FileCrudController<News>(options) {
	constructor(protected readonly newsService: NewsService) {
		super(newsService);
	}

	@Patch("publish-news/:id")
	async activateUser(@Param() idParam: IdParamDto) {
		return await this.newsService.publishNews(idParam.id);
	}

	@Get("")
	@IsPublic()
	async findAll(query: any) {
		return await this.newsService.findAll(query);
	}
}
