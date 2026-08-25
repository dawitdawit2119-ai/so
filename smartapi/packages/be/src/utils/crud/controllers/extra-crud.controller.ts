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
	ApiCreatedResponse,
	ApiExcludeEndpoint,
	ApiExtraModels,
	ApiOkResponse,
	ApiQuery,
	getSchemaPath,
} from "@nestjs/swagger";
import { QueryParams } from "../deocrators/query-parser.decorator";
import type { QueryParamsDto } from "../dtos/query-object.dto";
import { validateDto } from "../dtos/validate.dto";
import { TExtraCrudService } from "../services/extra-crud.service";
import { IdParamDto } from "../dtos/param.dto";
import { PermissionGuard } from "../../../modules/auth/services/permission.guard";
import { ApiPaginationQuery } from "../deocrators/pagination.decorator";
import { IsPublic } from "../../../modules/auth/decorators/public.decorator";
import { OptionalCurrentTenant } from "../../../modules/auth/decorators/tenant.decorator";
import { CurrentUser } from "../../../modules/auth/decorators/current-user.decorator";
import { TCurrentUser } from "../../../modules/auth/types/current-user.type";
import {
	ActivityAudit,
	type TActivityAuditOptions,
} from "../../../modules/mezgeb/mezgeb/client/activity-audit.decorator";

export type TEntityCrudOptions = {
	createDto?: { new (): NonNullable<unknown> };
	updateDto?: { new (): NonNullable<unknown> };
	responseDto?: { new (): NonNullable<unknown> };
	createResponseDto?: { new (): NonNullable<unknown> };
	updateResponseDto?: { new (): NonNullable<unknown> };
	listResponseDto?: { new (): NonNullable<unknown> };
	detailResponseDto?: { new (): NonNullable<unknown> };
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

export function TExtraCrudController<T>(options?: TEntityCrudOptions): any {
	@Controller()
	@ApiBearerAuth()
	class SchemaCrudControllerHost {
		constructor(public readonly schemaCrudService: TExtraCrudService<T>) {}

		@Get("/list/:id")
		@ApiPaginationQuery()
		@IsPublic(options.isFindAllPublic ?? false)
		@UseGuards(PermissionGuard(options?.findAllPermission))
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
			@QueryParams() query: QueryParamsDto<T>,
		) {
			return await this.schemaCrudService.findAll(param.id, query);
		}

		@Get("/:id")
		@IsPublic(options.isFindPublic ?? false)
		@UseGuards(PermissionGuard(options?.findPermission))
		@ApiOkResponse({ type: options.detailResponseDto ?? options.responseDto })
		async findOne(@Param() idParamDto: IdParamDto) {
			return await this.schemaCrudService.findOne(idParamDto.id);
		}

		@Post()
		@IsPublic(options.isCreatePublic ?? false)
		@UseGuards(PermissionGuard(options?.createPermission))
		@ApiBody({ type: options?.createDto })
		@ApiCreatedResponse({
			type: options.createResponseDto ?? options.responseDto,
		})
		@ActivityAudit(options?.activityAudit)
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
			// const orgId = user.employee?.organizationId;
			// if (orgId) {
			// 	itemData.organizationId = orgId;
			// }
			if (user.employee.position?.employeePositionId) {
				itemData.createdById = user.employee.position.employeePositionId;
			}
			return await this.schemaCrudService.create(itemData, user);
		}

		@Put("/:id")
		@IsPublic(options.isUpdatePublic ?? false)
		@UseGuards(PermissionGuard(options?.updatePermission))
		@ApiBody({ type: options?.updateDto })
		@ApiOkResponse({ type: options.updateDto ?? options.responseDto })
		@ActivityAudit(options?.activityAudit)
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
			// const orgId = user.employee?.organizationId;
			// if (orgId) {
			// 	itemData.organizationId = orgId;
			// }
			return await this.schemaCrudService.update(idParamDto.id, itemData, user);
		}

		@Delete("/:id")
		@IsPublic(options.isDeletePublic ?? false)
		@UseGuards(PermissionGuard(options?.deletePermission))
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
		@UseGuards(PermissionGuard(options?.softDeletePermission))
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

		@Get("/archived/:id")
		@ApiPaginationQuery()
		@ApiExcludeEndpoint(!options.hasArchive)
		@IsPublic(options.isArchivePublic ?? false)
		@UseGuards(PermissionGuard(options?.archivePermission))
		async findAllArchived(
			@Param() param: IdParamDto,
			@QueryParams() query: QueryParamsDto<T>,
		) {
			if (!options.hasArchive) {
				throw new BadRequestException("archive_not_supported");
			}
			return await this.schemaCrudService.findAllArchived(param.id, query);
		}

		@Patch("/:id/restore")
		@ApiExcludeEndpoint(!options.hasSoftDelete)
		@IsPublic(options.isRestorePublic ?? false)
		@UseGuards(PermissionGuard(options?.restorePermission))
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
