import {
	TExtraCrudController,
	type TEntityCrudOptions,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { ResourcePriceDto } from "../dtos/resource-price.dto";
import { PaymentSchedule } from "@/so/entities/booking/payment-schedule.entity";
import { PaymentScheduleService } from "../services/payment-schedule.service";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { GeneratePaymentScheduleDto } from "../dtos/payment-schedule.dto";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

const options: TEntityCrudOptions = {
	createDto: GeneratePaymentScheduleDto,
	updateDto: GeneratePaymentScheduleDto,
};

@Controller({ path: "payment-schedules", version: "1" })
@ApiTags("Booking: Payment Schedules")
export class PaymentScheduleController extends TExtraCrudController<PaymentSchedule>(
	options,
) {
	constructor(private readonly paymentScheduleService: PaymentScheduleService) {
		super(paymentScheduleService);
	}

	@Post("generate")
	@UseGuards(PermissionGuard(options?.findPermission))
	async generate(
		@Body() payload: GeneratePaymentScheduleDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.paymentScheduleService.generatePaymentSchedule(
			payload.bookingGroupId,
			payload.paymentTypeId,
			user,
		);
	}

	@Get("/detail/:id/booking-group")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async findAll(@Param() param: IdParamDto, @CurrentUser() user: TCurrentUser) {
		return await this.paymentScheduleService.myPaymentDetail(param.id, user);
	}
}
