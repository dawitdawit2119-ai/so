import {
	TEntityCrudController,
	type TEntityCrudOptions,
} from "@/so/utils/crud/controllers/entity-crud.controller";
import { Get, Query } from "@nestjs/common";
import { PermissionQueryDto } from "../dtos/permission.dto";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import {
	Body,
	Controller,
	MethodNotAllowedException,
	Post,
	UseGuards,
} from "@nestjs/common";
import type { Permission } from "@/so/entities/iam/user/permission.entity";
import { PermissionService } from "../services/permission.service";
import { ApiBody, ApiTags } from "@nestjs/swagger";
import { PermissionDto } from "../dtos/permission.dto";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { OptionalCurrentTenant } from "@/so/modules/auth/decorators/tenant.decorator";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { EIamPermissionKey } from "@/so/utils/enums/iam/iam.permission.enum";
import { ActivityAudit } from "@/so/modules/mezgeb";

const options: TEntityCrudOptions = {
	activityAudit: { objectType: "Permission" },
	createDto: PermissionDto,
	updateDto: PermissionDto,
	deletePermission: [EIamPermissionKey.DELETE_PERMISSION],
	updatePermission: [EIamPermissionKey.UPDATE_PERMISSION],
};

@Controller({ path: "permissions", version: "1" })
@ApiTags("Permissions")
export class PermissionController extends TEntityCrudController<Permission>(
	options,
) {
	constructor(private readonly permissionService: PermissionService) {
		super(permissionService);
	}

	@Post()
	@ApiBody({ type: options?.createDto })
	@IsPublic(options.isCreatePublic ?? false)
	@UseGuards(PermissionGuard(options.createPermission))
	@ActivityAudit({
		objectType: "Permission",
		eventType: "permission.creation_attempted",
	})
	async create(
		@Body() itemData: any,
		@OptionalCurrentTenant() tenantId: string,
		@CurrentUser() user: TCurrentUser,
	) {
		throw new MethodNotAllowedException("permission_creation_not_allowed");
	}

	@Get()
	@ApiPaginationQuery()
	@IsPublic(options.isFindAllPublic ?? false)
	@UseGuards(PermissionGuard(options.findAllPermission))
	async findAll(
		@QueryParams() query: PermissionQueryDto,
		@Query() _query: PermissionQueryDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.permissionService.findAll(query, user);
	}
}
