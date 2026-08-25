import { TEntityCrudOptions } from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller, Get, Param, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { FileCrudController } from "@/so/utils/crud/controllers/file-crud.controller";
import {
	CreateSocialMediaDto,
	UpdateSocialMediaDto,
} from "../dtos/social-media.dto";
import { SocialMedia } from "@/so/entities/cms/social-media.entity";
import { SocialMediaService } from "../services/social-media.service";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";

const options: TEntityCrudOptions = {
	createDto: CreateSocialMediaDto,
	updateDto: UpdateSocialMediaDto,
	isFindAllPublic: true,
	isFindPublic: true,
};

@Controller({ path: "social-medias", version: "1" })
@ApiTags("CMS: Social Media")
@ApiBearerAuth()
export class SocialMediaController extends FileCrudController<SocialMedia>(
	options,
) {
	constructor(protected readonly socialMediaService: SocialMediaService) {
		super(socialMediaService);
	}

	@Get("")
	@IsPublic()
	async findAll(query: any) {
		return await this.socialMediaService.findAll(query);
	}
}
