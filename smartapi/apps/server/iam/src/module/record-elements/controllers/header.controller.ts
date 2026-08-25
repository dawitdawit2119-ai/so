import {
	FileCrudController,
	TEntityCrudOptions,
} from "@/so/utils/crud/controllers/file-crud.controller";
import {
	Body,
	Controller,
	Get,
	Param,
	Post,
	Query,
	Req,
	UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiBody, ApiQuery, ApiTags } from "@nestjs/swagger";
import { SealDto } from "../dto/seal.dto";
import { RecordHeaderService } from "../service/header.service";
import { RecordHeader } from "@/so/entities/iam/record-element/header.entity";
import { EBase64Type } from "@/so/modules/minio/minio.type";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { OptionalCurrentTenant } from "@/so/modules/auth/decorators/tenant.decorator";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { BulkHeaderDto } from "../dto/bulk-header.dto";
import { ERecordType } from "@/so/utils/enums/statuses/record-type.enum";

const options: TEntityCrudOptions = {
	createDto: SealDto,
	maxFileSize: 2 * 1024 * 1024,
	fileTypes: [
		EBase64Type.PNG,
		EBase64Type.JPG,
		EBase64Type.JPEG,
		EBase64Type.SVG,
	],
};

@Controller("headers")
@ApiTags("Headers")
@ApiBearerAuth()
export class RecordHeaderController extends FileCrudController<RecordHeader>(
	options,
) {
	constructor(protected readonly sealService: RecordHeaderService) {
		super(sealService);
	}

	@Post("")
	@ApiBody({ type: options?.createDto })
	@IsPublic(options.isCreatePublic ?? false)
	@UseGuards(PermissionGuard(options?.createPermission))
	async create(
		@Body() itemData: BulkHeaderDto,
		@OptionalCurrentTenant() tenantId: string,
		@CurrentUser() user: TCurrentUser,
		@Req() req,
	) {
		await super.validateAndEnhanceItemData(itemData, tenantId);
		if (itemData.positionIds?.length) {
			for (const item of itemData.positionIds) {
				await this.sealService.create(
					{
						...itemData,
						positionId: item,
					},
					user,
					this.getCallbackBaseUrl(req),
				);
			}
		} else {
			await this.sealService.create(
				itemData,
				user,
				this.getCallbackBaseUrl(req),
			);
		}
		return {
			message: "Headers created successfully",
		};
	}

	@Get("/list/:id")
	@ApiPaginationQuery()
	@ApiQuery({
		name: "positionId",
		required: false,
		description:
			"When set, only headers scoped to this position id are returned",
		type: String,
	})
	@IsPublic(options.isFindAllPublic ?? false)
	@UseGuards(PermissionGuard(options.findAllPermission))
	async findAll(
		@QueryParams() query: QueryParamsDto<RecordHeader>,
		@Param() itemData: IdParamDto,
		@Query("positionId") positionId?: string,
		@Query("recordTypeKey") recordTypeKey?: ERecordType,
	) {
		return await this.sealService.findAll(
			query,
			itemData.id,
			positionId,
			recordTypeKey,
		);
	}
}
