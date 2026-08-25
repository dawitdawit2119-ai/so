import {
	TEntityCrudController,
	type TEntityCrudOptions,
} from "@/so/utils/crud/controllers/entity-crud.controller";
import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import {
	ApiBearerAuth,
	ApiBody,
	ApiCreatedResponse,
	ApiOkResponse,
	ApiTags,
} from "@nestjs/swagger";
import { SystemSetting } from "@/so/entities/iam/system-setting/system-setting.entity";
import { SystemSettingService } from "../services/system-setting.service";
import {
	CreateSystemSettingDto,
	UpdateSystemSettingDto,
} from "../dtos/system-setting.dto";
import { EIamPermissionKey } from "@/so/utils/enums/iam/iam.permission.enum";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { ActivityAudit } from "@/so/modules/mezgeb";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { MinioFileOptions } from "@/so/modules/minio/minio.type";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";

const options: TEntityCrudOptions = {
	activityAudit: { objectType: "SystemSetting" },
	createDto: CreateSystemSettingDto,
	updateDto: UpdateSystemSettingDto,
	createPermission: [EIamPermissionKey.CREATE_SYSTEM_SETTING],
	updatePermission: [EIamPermissionKey.UPDATE_SYSTEM_SETTING],
	deletePermission: [EIamPermissionKey.DELETE_SYSTEM_SETTING],
	softDeletePermission: [EIamPermissionKey.DELETE_SYSTEM_SETTING],
	// Public on purpose: settings like theme/branding must be readable before login.
	isFindPublic: true,
	isFindAllPublic: true,
};

@Controller({ path: "system-settings", version: "1" })
@ApiTags("System Settings")
@ApiBearerAuth()
export class SystemSettingController extends TEntityCrudController<SystemSetting>(
	options,
) {
	constructor(private readonly systemSettingService: SystemSettingService) {
		super(systemSettingService);
	}

	@Get("key/:key")
	@IsPublic(true)
	@ApiOkResponse({ type: SystemSetting })
	async findOneByKey(@Param("key") key: string) {
		return await this.systemSettingService.findOneByKey(key);
	}

	@Post("bulk")
	@UseGuards(PermissionGuard([EIamPermissionKey.CREATE_SYSTEM_SETTING]))
	@ApiBody({ type: CreateSystemSettingDto, isArray: true })
	@ApiCreatedResponse({ type: SystemSetting, isArray: true })
	@ActivityAudit({
		objectType: "SystemSetting",
		eventType: "system_setting.bulk_created",
	})
	async bulkCreate(
		@Body() itemData: CreateSystemSettingDto[],
		@CurrentUser() user: TCurrentUser,
	) {
		return this.systemSettingService.bulkCreate(itemData, user);
	}

	@Post("get-file-upload-key")
	async getFileUploadKey(@Body() body: MinioFileOptions) {
		return await this.systemSettingService.getFileUploadKey(body);
	}
}
