import {
	TExtraCrudController,
	type TEntityCrudOptions,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Body, Controller, Post, UseGuards } from "@nestjs/common";
import { ApiBody, ApiCreatedResponse, ApiTags } from "@nestjs/swagger";
import { DiscountPeriodService } from "../services/discount-period.service";
import { DiscountPeriod } from "@/so/entities/booking/discount-period.entity";
import { DiscountPeriodDto } from "../dtos/discount-period.dto";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";
import { OptionalCurrentTenant } from "@/so/modules/auth/decorators/tenant.decorator";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { formatEthiopianDateAmharic } from "@/so/utils/date-convertor";

const options: TEntityCrudOptions = {
	createDto: DiscountPeriodDto,
	updateDto: DiscountPeriodDto,
};

@Controller({ path: "discount-periods", version: "1" })
@ApiTags("Booking: Discount Periods")
export class DiscountPeriodController extends TExtraCrudController<DiscountPeriod>(
	options,
) {
	constructor(private readonly discountPeriodService: DiscountPeriodService) {
		super(discountPeriodService);
	}

	@Post()
	@UseGuards(PermissionGuard(options?.createPermission))
	@ApiBody({ type: options?.createDto })
	@ApiCreatedResponse({
		type: options.createResponseDto ?? options.responseDto,
	})
	async create(
		@Body() itemData: DiscountPeriodDto,
		@OptionalCurrentTenant() tenantId: string,
		@CurrentUser() user: TCurrentUser,
	) {
		if (tenantId) {
			itemData.tenantId = tenantId;
		}
		itemData.localeStartDate = {
			am: await formatEthiopianDateAmharic(itemData.startDate.getTime()),
			en: itemData.startDate.toString(),
		};
		itemData.localeEndDate = {
			am: await formatEthiopianDateAmharic(itemData.endDate.getTime()),
			en: itemData.endDate.toString(),
		};
		return await this.discountPeriodService.create(itemData, user);
	}
}
