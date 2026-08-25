import {
	TExtraCrudController,
	type TEntityCrudOptions,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { ApiBody, ApiTags } from "@nestjs/swagger";
import { BookingDiscountDto } from "../dtos/booking-discount.dto";
import { PaymentTypeService } from "../services/payment-type.service";
import { PaymentType } from "@/so/entities/booking/payment-type.entity";
import { PaymentTypeDto } from "../dtos/payment-type.dto";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { CurrentTenant } from "@/so/modules/auth/decorators/tenant.decorator";
import { validateDto } from "@/so/utils/crud/dtos/validate.dto";

const options: TEntityCrudOptions = {
	createDto: PaymentTypeDto,
	updateDto: PaymentTypeDto,
};

@Controller({ path: "payment-types", version: "1" })
@ApiTags("Booking: Payment Types")
export class PaymentTypeController extends TExtraCrudController<PaymentType>(
	options,
) {
	constructor(private readonly paymentTypeService: PaymentTypeService) {
		super(paymentTypeService);
	}

	@Post()
	@UseGuards(PermissionGuard(options?.createPermission))
	@ApiBody({ type: options?.createDto })
	async create(
		@Body() itemData: PaymentTypeDto,
		@CurrentTenant() tenantId: string,
	) {
		itemData.tenantId = tenantId;
		if (options?.createDto) await validateDto(options.createDto, itemData);
		return await this.schemaCrudService.create(itemData);
	}

	@Get("")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async findAll(
		@CurrentTenant() tenantId: string,
		@QueryParams() query: QueryParamsDto<PaymentType>,
	) {
		return await this.schemaCrudService.findAll(tenantId, query);
	}
}
