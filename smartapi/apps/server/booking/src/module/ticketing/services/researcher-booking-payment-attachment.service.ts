import { Inject, Injectable } from "@nestjs/common";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { ResearcherBookingPaymentAttachmentRepository } from "../repositories/researcher-booking-payment-attachment.repository";
import { ResearcherBookingPaymentAttachment } from "@/so/entities/ticketing/researcher-booking-payment-attachment.entity";
import { CreateResearcherBookingPaymentAttachmentDto } from "../dtos/researcher-booking-payment-attachment.dto";
import { DataSource, EntityManager } from "typeorm";
import { ResearcherBookingPaymentRepository } from "../repositories/researcher-booking-payment.repository";
import { ETicketBookingPaymentStatus } from "@/so/utils/enums/ticketing/ticketing.enum";
import { FileCrudService } from "@/so/utils/crud/services/file-crud.service";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import { EMinioBucket } from "@/so/modules/minio/minio.type";
import { ResearcherBookingPayment } from "@/so/entities/ticketing/researcher-booking-payment.entity";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";

@Injectable()
export class ResearcherBookingPaymentAttachmentService extends FileCrudService<ResearcherBookingPaymentAttachment> {
	constructor(
		protected readonly fileUploadService: FileUploadService,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly researcherBookingPaymentAttachmentRepository: ResearcherBookingPaymentAttachmentRepository,
		private readonly researcherBookingPaymentRepository: ResearcherBookingPaymentRepository,
		private readonly dataSource: DataSource,
	) {
		super(
			fileUploadService,
			rmsRMQClient,
			researcherBookingPaymentAttachmentRepository,
			EMinioBucket.PAYMENT_ATTACHMENTS,
		);
	}

	async create(
		itemData: CreateResearcherBookingPaymentAttachmentDto,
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
			await this.researcherBookingPaymentRepository.update(
				itemData.researcherBookingPaymentId,
				{ paidAt: Date(), paymentStatus: ETicketBookingPaymentStatus.PAID },
			);
			const item =
				await this.researcherBookingPaymentAttachmentRepository.create({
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
