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
import { DiscountLoyalty } from "@/so/entities/booking/discount-loyality.entity";
import { DiscountLoyaltyDto } from "../dtos/discount-loyality.dto";
import { DiscountLoyaltyService } from "../services/discount-loyalty.service";
import { CurrentTenant } from "@/so/modules/auth/decorators/tenant.decorator";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { validateDto } from "@/so/utils/crud/dtos/validate.dto";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { EPermissionKey } from "@/so/utils/enums/seed.enum";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";

const options: TEntityCrudOptions = {
	createDto: DiscountLoyaltyDto,
	updateDto: DiscountLoyaltyDto,
	// createPermission: [EPermissionKey.CAN_CREATE_DISCOUNT],
	// updatePermission: [EPermissionKey.CAN_UPDATE_DISCOUNT],
	// deletePermission: [EPermissionKey.CAN_DELETE_DISCOUNT],
	// findAllPermission: [EPermissionKey.CAN_VIEW_DISCOUNT],
};

@Controller({ path: "loyalty-discounts", version: "1" })
@ApiTags("Booking: Discount Loyalty")
export class DiscountLoyaltyController extends TExtraCrudController<DiscountLoyalty>(
	options,
) {
	constructor(private readonly bookingDiscountService: DiscountLoyaltyService) {
		super(bookingDiscountService);
	}

	@Post()
	@UseGuards(PermissionGuard(options?.createPermission))
	@ApiBody({ type: options?.createDto })
	async create(
		@Body() itemData: DiscountLoyaltyDto,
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
		@Body() itemData: DiscountLoyaltyDto,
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
		@QueryParams() query: QueryParamsDto<DiscountLoyalty>,
		@CurrentUser() user: TCurrentUser,
		@CurrentTenant() tenantId: string,
	) {
		return await this.bookingDiscountService.findAllTenants(query, tenantId);
	}

	@Get("active")
	@ApiPaginationQuery()
	@IsPublic()
	async findAllActive(
		@QueryParams() query: QueryParamsDto<DiscountLoyalty>,
		@CurrentUser() user: TCurrentUser,
		@CurrentTenant() tenantId: string,
	) {
		return await this.bookingDiscountService.findAllActiveTenants(
			query,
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
