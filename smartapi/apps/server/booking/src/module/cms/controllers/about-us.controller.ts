import { TEntityCrudOptions } from "@/so/utils/crud/controllers/extra-crud.controller";
import { Body, Controller, Get, Param, Patch, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiBody, ApiTags } from "@nestjs/swagger";
import { FileCrudController } from "@/so/utils/crud/controllers/file-crud.controller";
import {
	CreateAboutUsDto,
	OurStoryUploadFileStatusDto,
	UpdateAboutUsDto,
} from "../dtos/about-us.dto";
import { AboutUs } from "@/so/entities/cms/about-us.entity";
import { AboutUsService } from "../services/about-us.service";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";

const options: TEntityCrudOptions = {
	createDto: CreateAboutUsDto,
	updateDto: UpdateAboutUsDto,
	isFindAllPublic: true,
	isFindPublic: true,
};

@Controller({ path: "about-us", version: "1" })
@ApiTags("CMS: About Us")
@ApiBearerAuth()
export class AboutUsController extends FileCrudController<AboutUs>(options) {
	constructor(protected readonly aboutUsService: AboutUsService) {
		super(aboutUsService);
	}

	@Get("")
	@IsPublic()
	async findAll(query: any) {
		return await this.aboutUsService.findAll(query);
	}

	@Patch("/:id/our-story-upload-status")
	@UseGuards(PermissionGuard(options?.updatePermission))
	@ApiBody({ type: OurStoryUploadFileStatusDto })
	async ourStoryUploadStatus(
		@Param() param: IdParamDto,
		@Body() body: OurStoryUploadFileStatusDto,
	) {
		return await this.aboutUsService.ourStoryUploadStatus(param.id, body);
	}
}
