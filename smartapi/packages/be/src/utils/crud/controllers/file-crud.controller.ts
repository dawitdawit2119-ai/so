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
	Req,
	UseGuards,
} from "@nestjs/common";
import { FileCrudService } from "../services/file-crud.service";
import { ApiBearerAuth, ApiBody } from "@nestjs/swagger";
import { IdParamDto, UploadFileStatusDto } from "../dtos/param.dto";
import { validateDto } from "../dtos/validate.dto";
import { PermissionGuard } from "../../../modules/auth/services/permission.guard";
import { IsCurrentUpdateDto } from "../dtos/file.dto";
import {
	CurrentTenant,
	OptionalCurrentTenant,
} from "../../../modules/auth/decorators/tenant.decorator";
import { IsPublic } from "../../../modules/auth/decorators/public.decorator";
import { CurrentUser } from "../../../modules/auth/decorators/current-user.decorator";
import { TCurrentUser } from "../../../modules/auth/types/current-user.type";
import { QueryParams } from "../deocrators/query-parser.decorator";
import {
	ActivityAudit,
	type TActivityAuditOptions,
} from "../../../modules/mezgeb/mezgeb/client/activity-audit.decorator";
import { MinioFileOptions } from "../../../modules/minio/minio.type";
import { ApiPaginationQuery } from "../deocrators/pagination.decorator";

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
	fileTypes?: string[];
	maxFileSize?: number;
	activityAudit?: TActivityAuditOptions;
};

export function FileCrudController<T>(options?: TEntityCrudOptions): any {
	@Controller()
	@ApiBearerAuth()
	class FileCrudControllerHost<T> {
		constructor(private readonly fileCrudService: FileCrudService<T>) {}

		@Post("")
		@ApiBody({ type: options?.createDto })
		@IsPublic(options.isCreatePublic ?? false)
		@UseGuards(PermissionGuard(options?.createPermission))
		@ActivityAudit(options?.activityAudit)
		async create(
			@Body() itemData: any,
			@OptionalCurrentTenant() tenantId: string,
			@CurrentUser() user: TCurrentUser,
			@Req() req,
		) {
			await this.validateAndEnhanceItemData(itemData, tenantId);
			return await this.fileCrudService.create(
				itemData,
				user,
				this.getCallbackBaseUrl(req),
			);
		}

		private async validateAndEnhanceItemData(itemData: any, tenantId?: string) {
			itemData.createdAt = undefined;
			itemData.updatedAt = undefined;
			if (options?.createDto) await validateDto(options.createDto, itemData);
			if (tenantId) {
				itemData.tenantId = tenantId;
			}
			if (options?.fileTypes) {
				if (
					!options.fileTypes.includes(
						(itemData.fileInfo as MinioFileOptions).contentType,
					)
				) {
					throw new BadRequestException(
						`file_type_not_allowed: allowed_types_are_${options.fileTypes.join(",")}`,
					);
				}
			}
			if (options?.maxFileSize) {
				if (itemData.fileSize > options.maxFileSize) {
					throw new BadRequestException(
						`file_size_exceeded: max_file_size_is_${options.maxFileSize / (1024 * 1024)} MB`,
					);
				}
			}
		}

		@Post("get-file-upload-key")
		async getFileUploadKey(@Body() body: MinioFileOptions) {
			return await this.fileCrudService.getFileUploadKey(body);
		}

		@Get("/list/:id")
		@ApiPaginationQuery()
		@IsPublic(options.isFindAllPublic ?? false)
		@UseGuards(PermissionGuard(options?.findAllPermission))
		async findAll(@QueryParams() query: any, @Param() itemData: IdParamDto) {
			return await this.fileCrudService.findAll(query, itemData.id);
		}

		@Get("/list-with-presigned/:id")
		@IsPublic(options.isFindAllPublic ?? false)
		@UseGuards(PermissionGuard(options?.findAllPermission))
		async findAllWithPresigned(query: any, @Param() itemData: IdParamDto) {
			return await this.fileCrudService.findAllWithPresigned(
				query,
				itemData.id,
			);
		}

		@Get("/with-presigned")
		@ApiPaginationQuery()
		@IsPublic(options.isFindAllPublic ?? false)
		@UseGuards(PermissionGuard(options?.findAllPermission))
		async findAllWithPresignedByTenantId(
			@QueryParams() query: any,
			@CurrentTenant() tenantId: string,
		) {
			return await this.fileCrudService.findAllWithPresigned(query, tenantId);
		}

		@Get("/:id")
		@IsPublic(options.isFindPublic ?? false)
		@UseGuards(PermissionGuard(options?.findPermission))
		async findOne(@Param() idParamDto: IdParamDto) {
			return await this.fileCrudService.findOne(idParamDto.id);
		}

		@Put("/:id")
		@IsPublic(options.isUpdatePublic ?? false)
		@ApiBody({ type: options?.updateDto })
		@UseGuards(PermissionGuard(options?.updatePermission))
		@ActivityAudit(options?.activityAudit)
		async update(
			@Param() param: IdParamDto,
			@Body() itemData: any,
			@CurrentUser() user: TCurrentUser,
			@Req() req,
		) {
			await this.validateAndEnhanceItemData(itemData);
			return await this.fileCrudService.update(
				param.id,
				itemData,
				user,
				this.getCallbackBaseUrl(req),
			);
		}

		@Put("/change-status/:id")
		@IsPublic(options.isUpdatePublic ?? false)
		@UseGuards(PermissionGuard(options?.updatePermission))
		async changeStatus(
			@Param() param: IdParamDto,
			@Body() body: IsCurrentUpdateDto,
		) {
			return await this.fileCrudService.changeStatus(param.id, body.isCurrent);
		}

		@Delete("/:id")
		@IsPublic(options.isDeletePublic ?? false)
		@UseGuards(PermissionGuard(options?.deletePermission))
		@ActivityAudit(options?.activityAudit)
		async delete(
			@Param() param: IdParamDto,
			@CurrentUser() user: TCurrentUser,
		) {
			return await this.fileCrudService.delete(param.id, user);
		}

		@Patch("/:id/upload-status")
		@IsPublic(options.isUpdatePublic ?? false)
		@UseGuards(PermissionGuard(options?.updatePermission))
		@ApiBody({ type: UploadFileStatusDto })
		async uploadStatus(
			@Param() param: IdParamDto,
			@Body() body: UploadFileStatusDto,
		) {
			return await this.fileCrudService.uploadStatus(
				param.id,
				body.uploadedSuccessfully,
			);
		}

		private getCallbackBaseUrl(req: {
			protocol?: string;
			get?: (name: string) => string;
			url?: string;
		}) {
			const protocol = req?.protocol ?? "http";
			const host = req.get?.("x-forwarded-host") ?? req?.get?.("host");

			if (!host || !req?.url) {
				return undefined;
			}

			return `${protocol}://${host}${req.url}`;
		}
	}
	return FileCrudControllerHost;
}
