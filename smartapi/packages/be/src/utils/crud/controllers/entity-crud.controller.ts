import {
	BadRequestException,
	Body,
	Controller,
	Delete,
	Get,
	Param,
	Patch,
	Post,
	Put,
	Query,
	UseGuards,
	UseInterceptors,
} from "@nestjs/common";
import {
	ApiBearerAuth,
	ApiBody,
	ApiExcludeEndpoint,
	ApiQuery,
} from "@nestjs/swagger";
import { QueryParams } from "../deocrators/query-parser.decorator";
import type { QueryParamsDto } from "../dtos/query-object.dto";
import { validateDto } from "../dtos/validate.dto";
import type { TEntityCrudService } from "../services/entity-crud.service";
import { PermissionGuard } from "../../../modules/auth/services/permission.guard";
import { CurrentUser } from "../../../modules/auth/decorators/current-user.decorator";
import { TCurrentUser } from "../../../modules/auth/types/current-user.type";
import { ApiPaginationQuery } from "../deocrators/pagination.decorator";
import { IdParamDto } from "../dtos/param.dto";
import { OptionalCurrentTenant } from "../../../modules/auth/decorators/tenant.decorator";
import { IsPublic } from "../../../modules/auth/decorators/public.decorator";
import {
	ActivityAudit,
	type TActivityAuditOptions,
} from "../../../modules/mezgeb/mezgeb/client/activity-audit.decorator";

export type TEntityCrudOptions = {
	createDto?: { new (): NonNullable<unknown> };
	updateDto?: { new (): NonNullable<unknown> };
	createPermission?: string[];
	updatePermission?: string[];
	deletePermission?: string[];
	findPermission?: string[];
	findAllPermission?: string[];
	isCreatePublic?: boolean;
	isUpdatePublic?: boolean;
	isDeletePublic?: boolean;
	isFindPublic?: boolean;
	isFindAllPublic?: boolean;
	hasSoftDelete?: boolean;
	softDeletePermission?: string[];
	isSoftDeletePublic?: boolean;
	hasArchive?: boolean;
	archivePermission?: string[];
	isArchivePublic?: boolean;
	restorePermission?: string[];
	isRestorePublic?: boolean;
	activityAudit?: TActivityAuditOptions;
};

export function TEntityCrudController<T>(options?: TEntityCrudOptions): any {
	@Controller()
	@ApiBearerAuth()
	class SchemaCrudControllerHost {
		constructor(public readonly schemaCrudService: TEntityCrudService<T>) {}

		@Get()
		@ApiPaginationQuery()
		@IsPublic(options.isFindAllPublic ?? false)
		@UseGuards(PermissionGuard(options.findAllPermission))
		async findAll(
			@QueryParams() query: QueryParamsDto<T>,
			@CurrentUser() user: TCurrentUser,
		) {
			return await this.schemaCrudService.findAll(query, user);
		}

		@Get("/archived")
		@ApiPaginationQuery()
		@ApiExcludeEndpoint(!options.hasArchive)
		@IsPublic(options.isArchivePublic ?? false)
		@UseGuards(PermissionGuard(options.archivePermission))
		async findAllArchived(
			@QueryParams() query: QueryParamsDto<T>,
			@CurrentUser() user: TCurrentUser,
		) {
			if (!options.hasArchive) {
				throw new BadRequestException("archive_not_supported");
			}
			return await this.schemaCrudService.findAllArchived(query, user);
		}

		@Get("/:id")
		@IsPublic(options.isFindPublic ?? false)
		@UseGuards(PermissionGuard(options.findPermission))
		async findOne(
			@Param() idParamDto: IdParamDto,
			@CurrentUser() user: TCurrentUser,
		) {
			return await this.schemaCrudService.findOne(idParamDto.id, user);
		}

		@Post()
		@ApiBody({ type: options?.createDto })
		@IsPublic(options.isCreatePublic ?? false)
		@UseGuards(PermissionGuard(options.createPermission))
		@ActivityAudit(options?.activityAudit)
		async create(
			@Body() itemData: any,
			@OptionalCurrentTenant() tenantId: string,
			@CurrentUser() user: TCurrentUser,
		) {
			itemData.createdAt = undefined;
			itemData.updatedAt = undefined;
			if (options?.createDto) await validateDto(options.createDto, itemData);
			if (tenantId) {
				itemData.tenantId = tenantId;
			}
			return await this.schemaCrudService.create(itemData, user);
		}

		@Put("/:id")
		@ApiBody({ type: options?.updateDto })
		@IsPublic(options.isUpdatePublic ?? false)
		@UseGuards(PermissionGuard(options.updatePermission))
		@ActivityAudit(options?.activityAudit)
		async update(
			@Param() idParamDto: IdParamDto,
			@Body() itemData,
			@CurrentUser() user: TCurrentUser,
		) {
			itemData.createdAt = undefined;
			itemData.updatedAt = undefined;
			if (options?.updateDto) await validateDto(options.updateDto, itemData);
			return await this.schemaCrudService.update(idParamDto.id, itemData, user);
		}

		@Delete("/:id")
		@IsPublic(options.isDeletePublic ?? false)
		@UseGuards(PermissionGuard(options.deletePermission))
		@ActivityAudit(options?.activityAudit)
		async delete(
			@Param() idParamDto: IdParamDto,
			@CurrentUser() user: TCurrentUser,
		) {
			return await this.schemaCrudService.delete(idParamDto.id, user);
		}

		@Delete("/:id/soft")
		@ApiExcludeEndpoint(!options.hasSoftDelete)
		@IsPublic(options.isSoftDeletePublic ?? false)
		@UseGuards(PermissionGuard(options.softDeletePermission))
		@ActivityAudit(options?.activityAudit)
		async softDelete(
			@Param() idParamDto: IdParamDto,
			@CurrentUser() user: TCurrentUser,
		) {
			if (!options.hasSoftDelete) {
				throw new BadRequestException("soft_delete_not_supported");
			}
			return await this.schemaCrudService.softDelete(idParamDto.id, user);
		}

		@Patch("/:id/restore")
		@ApiExcludeEndpoint(!options.hasSoftDelete)
		@IsPublic(options.isRestorePublic ?? false)
		@UseGuards(PermissionGuard(options.restorePermission))
		@ActivityAudit(options?.activityAudit)
		async restore(
			@Param() idParamDto: IdParamDto,
			@CurrentUser() user: TCurrentUser,
		) {
			if (!options.hasSoftDelete) {
				throw new BadRequestException("soft_delete_not_supported");
			}
			return await this.schemaCrudService.restore(idParamDto.id, user);
		}
	}
	return SchemaCrudControllerHost;
}
