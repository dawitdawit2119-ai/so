import { TEntityCrudOptions } from "@/so/utils/crud/controllers/extra-crud.controller";
import { Body, Controller, Post, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiBody, ApiTags } from "@nestjs/swagger";
import { SocialMediaPost } from "@/so/entities/social-media/social-media-post.entity";
import {
	CreateSocialMediaPostDto,
	UpdateSocialMediaPostDto,
} from "../dtos/social-media-post.dto";
import { SocialMediaPostService } from "../services/social-media-post.service";
import { FileCrudController } from "@/so/utils/crud/controllers/file-crud.controller";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";
import { OptionalCurrentTenant } from "@/so/modules/auth/decorators/tenant.decorator";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { validateDto } from "@/so/utils/crud/dtos/validate.dto";

const options: TEntityCrudOptions = {
	createDto: CreateSocialMediaPostDto,
	updateDto: UpdateSocialMediaPostDto,
	isFindAllPublic: true,
	isFindPublic: true,
};

@Controller({ path: "social-media-posts", version: "1" })
@ApiTags("Social Media: Social Media Post")
@ApiBearerAuth()
export class SocialMediaPostController extends FileCrudController<SocialMediaPost>(
	options,
) {
	constructor(
		protected readonly SocialMediaPostService: SocialMediaPostService,
	) {
		super(SocialMediaPostService);
	}

	@Post("")
	@ApiBody({ type: options?.createDto })
	@IsPublic(options.isCreatePublic ?? false)
	@UseGuards(PermissionGuard(options?.createPermission))
	async create(
		@Body() itemData: CreateSocialMediaPostDto,
		@OptionalCurrentTenant() tenantId: string,
		@CurrentUser() user: TCurrentUser,
	) {
		if (tenantId) {
			itemData.tenantId = tenantId;
		}
		if (user) {
			itemData.createdById = user.id;
		}
		return await this.fileCrudService.create(itemData, user);
	}
}
