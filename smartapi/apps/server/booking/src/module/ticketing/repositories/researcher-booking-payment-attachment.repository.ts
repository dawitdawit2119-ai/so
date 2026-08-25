import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { ResearcherBookingPaymentAttachment } from "@/so/entities/ticketing/researcher-booking-payment-attachment.entity";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { FileCrudRepository } from "@/so/utils/crud/repositories/file-upload.repository";

@Injectable()
export class ResearcherBookingPaymentAttachmentRepository extends FileCrudRepository<ResearcherBookingPaymentAttachment> {
	constructor(
		@InjectRepository(ResearcherBookingPaymentAttachment)
		private readonly researcherBookingPaymentAttachmentRepository: Repository<ResearcherBookingPaymentAttachment>,
	) {
		super(
			researcherBookingPaymentAttachmentRepository,
			"researcherBookingPaymentId",
		);
	}
}
