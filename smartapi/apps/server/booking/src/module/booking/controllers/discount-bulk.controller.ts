import {
	TExtraCrudController,
	type TEntityCrudOptions,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import {
	Body,
	Controller,
	Get,
	Param,
	Patch,
	Post,
	Put,
	UseGuards,
} from "@nestjs/common";
import { ApiBody, ApiTags } from "@nestjs/swagger";
import { DiscountBulk } from "@/so/entities/booking/discount-bulk.entity";
import { DiscountBulkService } from "../services/discount-bulk.service";
import { DiscountBulkDto } from "../dtos/discount-bulk.dto";
import { CurrentTenant } from "@/so/modules/auth/decorators/tenant.decorator";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { validateDto } from "@/so/utils/crud/dtos/validate.dto";
import { ResourceDto } from "../dtos/resource.dto";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { TEntityCrudController } from "@/so/utils/crud/controllers/entity-crud.controller";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { EPermissionKey } from "@/so/utils/enums/seed.enum";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";

const options: TEntityCrudOptions = {
	createDto: DiscountBulkDto,
	updateDto: DiscountBulkDto,
	// createPermission: [EPermissionKey.CAN_CREATE_DISCOUNT],
	// updatePermission: [EPermissionKey.CAN_UPDATE_DISCOUNT],
	// deletePermission: [EPermissionKey.CAN_DELETE_DISCOUNT],
	// findAllPermission: [EPermissionKey.CAN_VIEW_DISCOUNT],
};

@Controller({ path: "bulk-discounts", version: "1" })
@ApiTags("Booking: Discount Bulk")
export class DiscountBulkController extends TEntityCrudController<DiscountBulk>(
	options,
) {
	constructor(private readonly bookingDiscountService: DiscountBulkService) {
		super(bookingDiscountService);
	}

	@Post()
	@UseGuards(PermissionGuard(options?.createPermission))
	@ApiBody({ type: options?.createDto })
	async create(
		@Body() itemData: DiscountBulkDto,
		@CurrentTenant() tenantId: string,
	) {
		itemData.tenantId = tenantId;
		if (options?.createDto) await validateDto(options.createDto, itemData);
		return await this.bookingDiscountService.createDiscount(itemData);
	}

	@Put("/:id")
	@UseGuards(PermissionGuard(options?.updatePermission))
	@ApiBody({ type: options?.updateDto })
	async update(
		@Param() idParamDto: IdParamDto,
		@Body() itemData: DiscountBulkDto,
		@CurrentTenant() tenantId: string,
	) {
		itemData.tenantId = tenantId;
		if (options?.updateDto) await validateDto(options.updateDto, itemData);
		return await this.bookingDiscountService.updateDiscount(
			idParamDto.id,
			itemData,
		);
	}

	@Get("tenants")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard(options.findAllPermission))
	async findAll(
		@QueryParams() query: QueryParamsDto<DiscountBulk>,
		@CurrentUser() user: TCurrentUser,
		@CurrentTenant() tenantId: string,
	) {
		return await this.bookingDiscountService.findAllTenants(query, tenantId);
	}

	@Get("active")
	@ApiPaginationQuery()
	@IsPublic()
	async findAllActive(
		@QueryParams() query: QueryParamsDto<DiscountBulk>,
		@CurrentUser() user: TCurrentUser,
		@CurrentTenant() tenantId: string,
	) {
		return await this.bookingDiscountService.findAllActiveTenants(
			query,
			tenantId,
		);
	}

	@Get("check-bulk-validation/:id")
	@ApiPaginationQuery()
	async check(
		@Param() idParamDto: IdParamDto,
		@CurrentUser() user: TCurrentUser,
		@CurrentTenant() tenantId: string,
	) {
		return await this.bookingDiscountService.checkBulkForBookingGroup(
			idParamDto.id,
			user,
			tenantId,
		);
	}

	@Patch("/:id/activate")
	@UseGuards(PermissionGuard(options?.updatePermission))
	async activateDiscount(
		@Param() idParamDto: IdParamDto,
		@CurrentTenant() tenantId: string,
	) {
		return await this.bookingDiscountService.activate(idParamDto.id, tenantId);
	}
	@Patch("/:id/de-activate")
	@UseGuards(PermissionGuard(options?.updatePermission))
	async deactivateDiscount(
		@Param() idParamDto: IdParamDto,
		@CurrentTenant() tenantId: string,
	) {
		return await this.bookingDiscountService.deactivate(
			idParamDto.id,
			tenantId,
		);
	}
}
