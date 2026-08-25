import { TEntityCrudOptions } from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import {
	CreateResearcherBookingPaymentAttachmentDto,
	UpdateResearcherBookingPaymentAttachmentDto,
} from "../dtos/researcher-booking-payment-attachment.dto";
import { ResearcherBookingPaymentAttachment } from "@/so/entities/ticketing/researcher-booking-payment-attachment.entity";
import { ResearcherBookingPaymentAttachmentService } from "../services/researcher-booking-payment-attachment.service";
import { FileCrudController } from "@/so/utils/crud/controllers/file-crud.controller";

const options: TEntityCrudOptions = {
	createDto: CreateResearcherBookingPaymentAttachmentDto,
	updateDto: UpdateResearcherBookingPaymentAttachmentDto,
};

@Controller({ path: "researcher-booking-payment-attachments", version: "1" })
@ApiTags("Ticketing: Researcher Booking Payment  Attachment")
@ApiBearerAuth()
export class ResearcherBookingPaymentAttachmentController extends FileCrudController<ResearcherBookingPaymentAttachment>(
	options,
) {
	constructor(
		protected readonly researcherBookingPaymentAttachmentService: ResearcherBookingPaymentAttachmentService,
	) {
		super(researcherBookingPaymentAttachmentService);
	}
}
