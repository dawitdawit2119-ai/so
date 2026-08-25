import { SocialMedia } from "@/so/entities/chronicle/cms/social-media.entity";
import {
	TEntityCrudOptions,
	TExtraCrudController,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Body, Controller, Get, Post, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiBody, ApiTags } from "@nestjs/swagger";
import {
	CreateSocialMediaDto,
	SocialMediaParams,
	UpdateSocialMediaDto,
} from "../dtos/social-media.dto";
import { SocialMediaService } from "../services/social-media.service";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { OptionalCurrentTenant } from "@/so/modules/auth/decorators/tenant.decorator";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";

const options: TEntityCrudOptions = {
	createDto: CreateSocialMediaDto,
	updateDto: UpdateSocialMediaDto,
	isCreatePublic: true,
};

@Controller({ path: "social-media", version: "1" })
@ApiTags("CMS: Social Media")
@ApiBearerAuth()
export class SocialMediaController extends TExtraCrudController<SocialMedia>(
	options,
) {
	constructor(protected readonly socialMediaService: SocialMediaService) {
		super(socialMediaService);
	}

	@Post()
	@UseGuards(PermissionGuard(options?.createPermission))
	@ApiBody({ type: CreateSocialMediaDto })
	async create(
		@Body() itemData: CreateSocialMediaDto,
		@OptionalCurrentTenant() tenantId: string,
		@CurrentUser() user: TCurrentUser,
	) {
		if (tenantId) {
			itemData.tenantId = tenantId;
		}
		itemData.unitId = user.employee.unitId;
		return await this.socialMediaService.create(itemData, user);
	}

	@Get("/list")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async findAllSocialMedia(
		@QueryParams() query: QueryParamsDto<SocialMedia>,
		@CurrentUser() user: TCurrentUser,
		@Query() socialMediaParams: SocialMediaParams,
	) {
		return await this.socialMediaService.findAllSocialMedia(
			user.employee.unitId,
			query,
			socialMediaParams,
		);
	}
}
