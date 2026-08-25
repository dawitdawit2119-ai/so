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
import { RecordFooter } from "@/so/entities/iam/record-element/footer.entity";
import { RecordFooterService } from "../service/footer.service";
import { EBase64Type } from "@/so/modules/minio/minio.type";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { BulkHeaderDto } from "../dto/bulk-header.dto";
import { OptionalCurrentTenant } from "@/so/modules/auth/decorators/tenant.decorator";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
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

@Controller("footers")
@ApiTags("Footers")
@ApiBearerAuth()
export class RecordFooterController extends FileCrudController<RecordFooter>(
	options,
) {
	constructor(protected readonly footerService: RecordFooterService) {
		super(footerService);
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
		if (itemData.positionIds.length) {
			for (const item of itemData.positionIds) {
				await this.footerService.create(
					{
						...itemData,
						positionId: item,
					},
					user,
					this.getCallbackBaseUrl(req),
				);
			}
		} else {
			await this.footerService.create(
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
			"When set, only footers scoped to this position id are returned",
		type: String,
	})
	@IsPublic(options.isFindAllPublic ?? false)
	@UseGuards(PermissionGuard(options.findAllPermission))
	async findAll(
		@QueryParams() query: QueryParamsDto<RecordFooter>,
		@Param() itemData: IdParamDto,
		@Query("positionId") positionId?: string,
		@Query("recordTypeKey") recordTypeKey?: ERecordType,
	) {
		return await this.footerService.findAll(
			query,
			itemData.id,
			positionId,
			recordTypeKey,
		);
	}
}
