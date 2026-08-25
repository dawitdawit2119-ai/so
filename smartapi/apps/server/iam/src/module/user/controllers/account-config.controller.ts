import { TEntityCrudOptions } from "@/so/utils/crud/controllers/file-crud.controller";
import {
	Body,
	Controller,
	Get,
	Param,
	Post,
	Put,
	UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiBody, ApiTags } from "@nestjs/swagger";
import { TExtraCrudController } from "@/so/utils/crud/controllers/extra-crud.controller";
import { AccountConfigService } from "../services/account-config.service";
import { AccountConfiguration } from "@/so/entities/iam/user/account-config.entity";
import {
	AccountConfigDto,
	MyAccountConfigDto,
} from "../dtos/account-config.dto";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";
import { OptionalCurrentTenant } from "@/so/modules/auth/decorators/tenant.decorator";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { validateDto } from "@/so/utils/crud/dtos/validate.dto";
import { EPermissionKey } from "@/so/utils/enums/seed.enum";
import { ActivityAudit } from "@/so/modules/mezgeb";

const options: TEntityCrudOptions = {
	activityAudit: { objectType: "AccountConfiguration" },
	createDto: AccountConfigDto,
};

@Controller("account-configurations")
@ApiTags("Account Configurations")
@ApiBearerAuth()
export class AccountConfigController extends TExtraCrudController<AccountConfiguration>(
	options,
) {
	constructor(protected readonly footerService: AccountConfigService) {
		super(footerService);
	}

	@Get("/list/:id")
	@ApiPaginationQuery()
	@UseGuards(
		PermissionGuard([EPermissionKey.CAN_MANAGE_USERS_ACCOUNT_CONFIGURATION]),
	)
	async findAll(
		@Param() param: IdParamDto,
		@QueryParams() query: QueryParamsDto<AccountConfiguration>,
	) {
		return await this.footerService.findAll(param.id, query);
	}

	@Get("/my-config")
	@ApiPaginationQuery()
	async findMyAccountConfigurations(
		@CurrentUser() user: TCurrentUser,
		@QueryParams() query: QueryParamsDto<AccountConfiguration>,
	) {
		return await this.footerService.findAll(user.id, query);
	}

	@Post()
	@UseGuards(
		PermissionGuard([EPermissionKey.CAN_MANAGE_USERS_ACCOUNT_CONFIGURATION]),
	)
	@ApiBody({ type: options?.createDto })
	@ActivityAudit({
		objectType: "AccountConfiguration",
		eventType: "account_configuration.created",
	})
	async create(
		@Body() itemData: AccountConfigDto,
		@OptionalCurrentTenant() tenantId: string,
		@CurrentUser() user: TCurrentUser,
	) {
		if (options?.createDto) await validateDto(options.createDto, itemData);
		return await this.footerService.create(itemData, user);
	}

	@Post("/set-my-config")
	@IsPublic(options.isCreatePublic ?? false)
	@UseGuards(PermissionGuard(options?.createPermission))
	@ApiBody({ type: MyAccountConfigDto })
	@ActivityAudit({
		objectType: "AccountConfiguration",
		eventType: "account_configuration.my_config_set",
	})
	async setMyConfig(
		@Body() itemData: MyAccountConfigDto,
		@CurrentUser() user: TCurrentUser,
	) {
		itemData.userId = user.id;
		return await this.footerService.create(itemData, user);
	}

	@Put("/:id")
	@UseGuards(
		PermissionGuard([EPermissionKey.CAN_MANAGE_USERS_ACCOUNT_CONFIGURATION]),
	)
	@ApiBody({ type: options?.updateDto })
	@ActivityAudit({
		objectType: "AccountConfiguration",
		eventType: "account_configuration.updated",
	})
	async update(
		@Param() idParamDto: IdParamDto,
		@Body() itemData: MyAccountConfigDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.footerService.update(idParamDto.id, itemData, user);
	}

	@Put("/my-config/:id")
	@IsPublic(options.isUpdatePublic ?? false)
	@UseGuards(PermissionGuard(options?.updatePermission))
	@ApiBody({ type: options?.updateDto })
	@ActivityAudit({
		objectType: "AccountConfiguration",
		eventType: "account_configuration.my_config_updated",
	})
	async updateMyConfig(
		@Param() idParamDto: IdParamDto,
		@Body() itemData: MyAccountConfigDto,
		@CurrentUser() user: TCurrentUser,
	) {
		if (options?.updateDto) await validateDto(options.updateDto, itemData);
		itemData.userId = user.id;
		return await this.footerService.update(idParamDto.id, itemData, user);
	}
}
