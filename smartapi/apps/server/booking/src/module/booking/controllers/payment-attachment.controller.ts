import {
	FileCrudController,
	TEntityCrudOptions,
} from "@/so/utils/crud/controllers/file-crud.controller";
import { Controller, Get, Param, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { PaymentAttachmentService } from "../services/payment-attachment.service";
import { PaymentAttachment } from "@/so/entities/booking/payment-attachment.entity";
import { PaymentAttachmentDto } from "../dtos/payment-attachment.dto";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

const options: TEntityCrudOptions = {
	createDto: PaymentAttachmentDto,
};

@Controller("payment-attachments")
@ApiTags("Booking: Payment Attachments")
@ApiBearerAuth()
export class PaymentAttachmentController extends FileCrudController<PaymentAttachment>(
	options,
) {
	constructor(
		protected readonly paymentAttachmentService: PaymentAttachmentService,
	) {
		super(paymentAttachmentService);
	}

	@Get("/list-with-presigned/:id/booking-group")
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async findAllWithPresigned(
		@QueryParams() query: QueryParamsDto<PaymentAttachment>,
		@Param() itemData: IdParamDto,
	) {
		return await this.paymentAttachmentService.getPaymentAttachmentByBookingGroupId(
			query,
			itemData.id,
		);
	}
}
