import { TEntityCrudOptions } from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { SocialMediaAccount } from "@/so/entities/social-media/social-media-account.entity";
import {
	CreateSocialMediaAccountDto,
	UpdateSocialMediaAccountDto,
} from "../dtos/social-media-account.dto";
import { SocialMediaAccountService } from "../services/social-media-account.service";
import { TEntityCrudController } from "@/so/utils/crud/controllers/entity-crud.controller";

const options: TEntityCrudOptions = {
	createDto: CreateSocialMediaAccountDto,
	updateDto: UpdateSocialMediaAccountDto,
	isFindAllPublic: true,
	isFindPublic: true,
};

@Controller({ path: "social-media-accounts", version: "1" })
@ApiTags("Social Media: Social Media Account")
@ApiBearerAuth()
export class SocialMediaAccountController extends TEntityCrudController<SocialMediaAccount>(
	options,
) {
	constructor(
		protected readonly SocialMediaAccountService: SocialMediaAccountService,
	) {
		super(SocialMediaAccountService);
	}
}
