import {
	TExtraCrudController,
	type TEntityCrudOptions,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import {
	ApiBearerAuth,
	ApiExtraModels,
	ApiOkResponse,
	getSchemaPath,
	ApiBody,
	ApiCreatedResponse,
	ApiTags,
} from "@nestjs/swagger";
import { SiteSetting } from "@/so/entities/iam/site/site-setting.entity";
import { SiteSettingService } from "../services/site-setting.service";
import {
	CreateSiteSettingDto,
	UpdateSiteSettingDto,
} from "../dtos/site-setting.dto";
import { EIamPermissionKey } from "@/so/utils/enums/iam/iam.permission.enum";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { MinioFileOptions } from "@/so/modules/minio/minio.type";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { ActivityAudit } from "@/so/modules/mezgeb";

const options: TEntityCrudOptions = {
	activityAudit: { objectType: "SiteSetting" },
	createDto: CreateSiteSettingDto,
	updateDto: UpdateSiteSettingDto,
	createPermission: [EIamPermissionKey.CREATE_SITE],
	updatePermission: [EIamPermissionKey.UPDATE_SITE],
	deletePermission: [EIamPermissionKey.DELETE_SITE],
	softDeletePermission: [EIamPermissionKey.DELETE_SITE],
	archivePermission: [EIamPermissionKey.DELETE_SITE],
};

@Controller({ path: "site-settings", version: "1" })
@ApiTags("Site Settings")
@ApiBearerAuth()
@ApiExtraModels(SiteSetting)
export class SiteSettingController extends TExtraCrudController<SiteSetting>(
	options,
) {
	constructor(private readonly siteSettingService: SiteSettingService) {
		super(siteSettingService);
	}

	@Get("/list/key/:key")
	@ApiPaginationQuery()
	@IsPublic(true)
	@ApiOkResponse({
		schema: {
			properties: {
				count: { type: "number" },
				items: {
					type: "array",
					items: {
						$ref: getSchemaPath(SiteSetting),
					},
				},
			},
		},
	})
	async findAllBySiteKey(
		@Param("key") key: string,
		@QueryParams() query: QueryParamsDto<SiteSetting>,
	) {
		return await this.siteSettingService.findAllBySiteKey(key, query);
	}

	@Post("bulk")
	@UseGuards(PermissionGuard([EIamPermissionKey.CREATE_SITE]))
	@ApiBody({ type: CreateSiteSettingDto, isArray: true })
	@ApiCreatedResponse({ type: SiteSetting, isArray: true })
	@ActivityAudit({
		objectType: "SiteSetting",
		eventType: "site_setting.bulk_created",
	})
	async bulkCreate(
		@Body() itemData: CreateSiteSettingDto[],
		@CurrentUser() user: TCurrentUser,
	) {
		return this.siteSettingService.bulkCreate(itemData, user);
	}

	@Post("get-file-upload-key")
	async getFileUploadKey(@Body() body: MinioFileOptions) {
		return await this.siteSettingService.getFileUploadKey(body);
	}

	@Get("/list/:id")
	@ApiPaginationQuery()
	@IsPublic()
	@ApiOkResponse({
		schema: {
			allOf: [
				{
					properties: {
						count: { type: "number" },
						items: {
							type: "array",
							items: {
								$ref: getSchemaPath(
									options.listResponseDto ?? options.responseDto,
								),
							},
						},
					},
				},
			],
		},
	})
	async findAll(
		@Param() param: IdParamDto,
		@QueryParams() query: QueryParamsDto<SiteSetting>,
	) {
		return await this.siteSettingService.findAll(param.id, query);
	}

	@Get("/:id")
	@IsPublic(options.isFindPublic ?? false)
	@ApiOkResponse({ type: options.detailResponseDto ?? options.responseDto })
	async findOne(@Param() idParamDto: IdParamDto) {
		return await this.siteSettingService.findOne(idParamDto.id);
	}
}
