import { type TEntityCrudOptions } from "@/so/utils/crud/controllers/entity-crud.controller";
import {
	Body,
	Controller,
	Get,
	Param,
	Post,
	Put,
	Req,
	UseGuards,
} from "@nestjs/common";
import {
	ApiBody,
	ApiCreatedResponse,
	ApiOkResponse,
	ApiTags,
} from "@nestjs/swagger";
import { TExtraCrudController } from "@/so/utils/crud/controllers/extra-crud.controller";
import { OrganizationConfigurationService } from "../services/organization-configuration.service";
import { OrganizationConfiguration } from "@/so/entities/iam/organization-structure/organization-configuration.entity";
import { OrganizationConfigurationDto } from "../dtos/organization-configuration.dto";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { OptionalCurrentTenant } from "@/so/modules/auth/decorators/tenant.decorator";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { validateDto } from "@/so/utils/crud/dtos/validate.dto";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { ActivityAudit } from "@/so/modules/mezgeb";

const options: TEntityCrudOptions = {
	activityAudit: { objectType: "OrganizationConfiguration" },
	createDto: OrganizationConfigurationDto,
	updateDto: OrganizationConfigurationDto,
};

@Controller({ path: "organization-configurations", version: "1" })
@ApiTags("Organization Configurations")
export class OrganizationConfigurationController extends TExtraCrudController<OrganizationConfiguration>(
	options,
) {
	constructor(
		private readonly orgConfService: OrganizationConfigurationService,
	) {
		super(orgConfService);
	}

	@Post()
	@IsPublic(options.isCreatePublic ?? false)
	@UseGuards(PermissionGuard(options?.createPermission))
	@ApiBody({ type: options?.createDto })
	@ApiCreatedResponse({
		type: OrganizationConfigurationDto,
	})
	@ActivityAudit({
		objectType: "OrganizationConfiguration",
		eventType: "organization_configuration.created",
	})
	async create(
		@Body() itemData,
		@OptionalCurrentTenant() tenantId: string,
		@CurrentUser() user: TCurrentUser,
	) {
		itemData.createdAt = undefined;
		itemData.updatedAt = undefined;
		if (options?.createDto) await validateDto(options.createDto, itemData);
		if (tenantId) {
			itemData.tenantId = tenantId;
		}
		if (user.employee.position?.employeePositionId) {
			itemData.createdById = user.employee.position.employeePositionId;
		}
		return await this.schemaCrudService.create(itemData, user);
	}

	@Put("/:id")
	@IsPublic(options.isUpdatePublic ?? false)
	@UseGuards(PermissionGuard(options?.updatePermission))
	@ApiBody({ type: options?.updateDto })
	@ApiOkResponse({ type: OrganizationConfigurationDto })
	@ActivityAudit({
		objectType: "OrganizationConfiguration",
		eventType: "organization_configuration.updated",
	})
	async update(
		@Param() idParamDto: IdParamDto,
		@Body() itemData,
		@CurrentUser() user: TCurrentUser,
	) {
		itemData.createdAt = undefined;
		itemData.updatedAt = undefined;
		if (options?.updateDto) await validateDto(options.updateDto, itemData);
		if (user.employee.position?.employeePositionId) {
			itemData.updatedById = user.employee.position.employeePositionId;
		}
		return await this.schemaCrudService.update(idParamDto.id, itemData, user);
	}

	@Get("can-receive-complaint")
	@IsPublic()
	@ApiPaginationQuery()
	async findOrgsWithComplaintEnabled(
		@QueryParams() query: QueryParamsDto<OrganizationConfiguration>,
	) {
		return await this.orgConfService.findOrgsWithComplaintEnabled(query);
	}

	@Get("protocol")
	@IsPublic()
	async getProtocol(@Req() req: any) {
		const protocol = req?.protocol ?? "http";
		const host = req?.get?.("host");

		return {
			protocol,
			host,
		};
	}
}
