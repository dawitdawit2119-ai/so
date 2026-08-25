import { TEntityCrudOptions } from "@/so/utils/crud/controllers/entity-crud.controller";
import {
	Body,
	Controller,
	Delete,
	ForbiddenException,
	Get,
	NotFoundException,
	Param,
	Patch,
	Put,
	UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiBody, ApiTags } from "@nestjs/swagger";
import { TEntityCrudController } from "@/so/utils/crud/controllers/entity-crud.controller";
import { PositionType } from "@/so/entities/iam/organization-structure/position-type.entity";
import { PositionTypeService } from "../services/position-type.service";
import {
	MigratePositionFromDto,
	MigratePositionFromParamsDto,
	PositionTypeDto,
} from "../dtos/position-type.dto";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { TExtraCrudController } from "@/so/utils/crud/controllers/extra-crud.controller";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { validateDto } from "@/so/utils/crud/dtos/validate.dto";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { EPermissionKey } from "@/so/utils/enums/seed.enum";
import { DeleteResult } from "typeorm";
import { ActivityAudit } from "@/so/modules/mezgeb";

const options: TEntityCrudOptions = {
	activityAudit: { objectType: "PositionType" },
	createDto: PositionTypeDto,
	updateDto: PositionTypeDto,
};

@Controller({ path: "position-types", version: "1" })
@ApiTags("Position Types")
@ApiBearerAuth()
export class PositionTypeController extends TExtraCrudController<PositionType>(
	options,
) {
	constructor(private readonly roleService: PositionTypeService) {
		super(roleService);
	}

	@Get("")
	@ApiPaginationQuery()
	@IsPublic(options.isFindAllPublic ?? false)
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async findAllPositionType(
		@QueryParams() query: QueryParamsDto<PositionType>,
	) {
		return await this.roleService.findAllCommon(query);
	}

	@Patch(":toId/migrate-position-from/:fromId")
	@UseGuards(PermissionGuard(options?.createPermission))
	@ActivityAudit({
		objectType: "PositionType",
		eventType: "position_type.migrated_from",
	})
	async migratePositionFrom(
		@Param() paramDto: MigratePositionFromParamsDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.roleService.migratePositionFrom(paramDto, user);
	}

	@Patch(":id/migrate-position-by-position")
	@UseGuards(PermissionGuard(options?.createPermission))
	@ApiBody({ type: MigratePositionFromDto })
	@ActivityAudit({
		objectType: "PositionType",
		eventType: "position_type.migrated_by_position",
	})
	async migrateByPosition(
		@Param() paramDto: IdParamDto,
		@CurrentUser() user: TCurrentUser,
		@Body() body: MigratePositionFromDto,
	) {
		return await this.roleService.migrateByPosition(paramDto.id, body, user);
	}

	@Get("/list-with-commons/:id")
	@ApiPaginationQuery()
	@IsPublic(options.isFindAllPublic ?? false)
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async findAllWithUnit(
		@Param() param: IdParamDto,
		@QueryParams() query: QueryParamsDto<PositionType>,
	) {
		return await this.roleService.findAllCommonAndUnit(param.id, query);
	}

	@Put("/:id")
	@IsPublic(options.isUpdatePublic ?? false)
	@UseGuards(PermissionGuard(options?.updatePermission)) // ← Base permission check
	@ApiBody({ type: PositionTypeDto })
	@ActivityAudit({
		objectType: "PositionType",
		eventType: "position_type.updated",
	})
	async update(
		@Param() idParamDto: IdParamDto,
		@Body() itemData: PositionTypeDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.roleService.updatePositionType(
			idParamDto.id,
			itemData,
			user,
		);
	}

	@Delete("/:id")
	@IsPublic(options.isDeletePublic ?? false)
	@UseGuards(PermissionGuard(options?.deletePermission))
	@ActivityAudit({
		objectType: "PositionType",
		eventType: "position_type.deleted",
	})
	async delete(
		@Param() idParamDto: IdParamDto,
		@CurrentUser() user: TCurrentUser,
	): Promise<DeleteResult> {
		return await this.roleService.deletePositionType(idParamDto.id, user);
	}
}
