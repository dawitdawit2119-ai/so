import {
	TEntityCrudOptions,
	TExtraCrudController,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { SocialMediaPostAccountMapping } from "@/so/entities/social-media/social-media-post-account-mapping.entity";
import {
	CreateSocialMediaPostAccountMappingDto,
	UpdateSocialMediaPostAccountMappingDto,
} from "../dtos/social-media-post-account-mapping.dto";
import { SocialMediaPostAccountMappingService } from "../services/social-media-post-account-mapping.service";

const options: TEntityCrudOptions = {
	createDto: CreateSocialMediaPostAccountMappingDto,
	updateDto: UpdateSocialMediaPostAccountMappingDto,
	isFindAllPublic: true,
	isFindPublic: true,
};

@Controller({ path: "social-media-post-account-mappings", version: "1" })
@ApiTags("Social Media: Social Media PostAccountMapping")
@ApiBearerAuth()
export class SocialMediaPostAccountMappingController extends TExtraCrudController<SocialMediaPostAccountMapping>(
	options,
) {
	constructor(
		protected readonly SocialMediaPostAccountMappingService: SocialMediaPostAccountMappingService,
	) {
		super(SocialMediaPostAccountMappingService);
	}
}
