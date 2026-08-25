import { Inject, Injectable } from "@nestjs/common";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { TicketBookingPaymentAttachmentRepository } from "../repositories/ticket-booking-payment-attachment.repository";
import { TicketBookingPaymentAttachment } from "@/so/entities/ticketing/ticket-booking-payment-attachment.entity";
import { CreateTicketBookingPaymentAttachmentDto } from "../dtos/ticket-booking-payment-attachment.dto";
import { DataSource, EntityManager } from "typeorm";
import { TicketBookingPaymentRepository } from "../repositories/ticket-booking-payment.repository";
import { ETicketBookingPaymentStatus } from "@/so/utils/enums/ticketing/ticketing.enum";
import { FileCrudService } from "@/so/utils/crud/services/file-crud.service";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import { EMinioBucket } from "@/so/modules/minio/minio.type";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";

@Injectable()
export class TicketBookingPaymentAttachmentService extends FileCrudService<TicketBookingPaymentAttachment> {
	constructor(
		protected readonly fileUploadService: FileUploadService,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly ticketBookingPaymentAttachmentRepository: TicketBookingPaymentAttachmentRepository,
		private readonly ticketBookingPaymentRepository: TicketBookingPaymentRepository,
		private readonly dataSource: DataSource,
	) {
		super(
			fileUploadService,
			rmsRMQClient,
			ticketBookingPaymentAttachmentRepository,
			EMinioBucket.PAYMENT_ATTACHMENTS,
		);
	}

	async create(
		itemData: CreateTicketBookingPaymentAttachmentDto,
		user: TCurrentUser,
	): Promise<any> {
		return await this.dataSource.manager.transaction(async (manager) => {
			super.validateFileInfo(itemData.fileInfo);
			let fileInfo = { fileInfo: itemData.fileInfo, presigned: null };
			if (!itemData.fileInfo.bucket) {
				fileInfo = await this.fileUploadService.getUploadPresigned(
					itemData.fileInfo,
					this.bucket,
				);
			}
			await this.ticketBookingPaymentRepository.update(
				itemData.ticketBookingPaymentId,
				{ paidAt: Date(), paymentStatus: ETicketBookingPaymentStatus.PAID },
			);
			const item = await this.ticketBookingPaymentAttachmentRepository.create({
				...itemData,
				fileInfo: fileInfo.fileInfo,
			} as any);

			return {
				...item,
				fileInfo: fileInfo.fileInfo,
				presigned: fileInfo.presigned,
			};
		});
	}
}
