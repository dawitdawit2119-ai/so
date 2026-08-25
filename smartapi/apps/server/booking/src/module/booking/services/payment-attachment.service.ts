import { Inject, Injectable } from "@nestjs/common";
import { FileCrudService } from "@/so/utils/crud/services/file-crud.service";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import { EMinioBucket } from "@/so/modules/minio/minio.type";
import { PaymentAttachment } from "@/so/entities/booking/payment-attachment.entity";
import { PaymentAttachmentRepository } from "../repositories/payment-attachment.repository";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class PaymentAttachmentService extends FileCrudService<PaymentAttachment> {
	constructor(
		protected readonly fileUploadService: FileUploadService,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly paymentAttachmentRepository: PaymentAttachmentRepository,
	) {
		super(
			fileUploadService,
			rmsRMQClient,
			paymentAttachmentRepository,
			EMinioBucket.PAYMENT_ATTACHMENTS,
		);
	}

	async getPaymentAttachmentByBookingGroupId(
		query: QueryParamsDto<PaymentAttachment>,
		groupId: string,
	) {
		const [items, count] =
			await this.paymentAttachmentRepository.getPaymentAttachmentByBookingGroupId(
				query,
				groupId,
			);
		const itemsWithPresigned = await Promise.all(
			items.map(async (item) => {
				const fileInfo = item.fileInfo;
				if (!fileInfo) {
					return null;
				}
				const { fileInfo: info, presigned } =
					await this.fileUploadService.getDownloadPresigned(fileInfo);
				return { ...item, fileInfo: info, presigned };
			}),
		);
		return { count, items: itemsWithPresigned.filter(Boolean) };
	}
}
