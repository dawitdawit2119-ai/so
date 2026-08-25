import { Injectable } from "@nestjs/common";
import { FileCrudRepository } from "@/so/utils/crud/repositories/file-upload.repository";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { ResourceImage } from "@/so/entities/booking/resource-image.entity";
import { PaymentAttachment } from "@/so/entities/booking/payment-attachment.entity";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

@Injectable()
export class PaymentAttachmentRepository extends FileCrudRepository<PaymentAttachment> {
	constructor(
		@InjectRepository(PaymentAttachment)
		private readonly paymentAttachmentRepository: Repository<PaymentAttachment>,
	) {
		super(paymentAttachmentRepository, "paymentDetailId");
	}

	async getPaymentAttachmentByBookingGroupId(
		query: QueryParamsDto<PaymentAttachment>,
		bookingGroupId: string,
	) {
		const attachments = await this.paymentAttachmentRepository.findAndCount({
			where: {
				paymentDetail: {
					schedule: {
						bookingGroupId,
					},
				},
			},
		});

		return attachments;
	}
}
