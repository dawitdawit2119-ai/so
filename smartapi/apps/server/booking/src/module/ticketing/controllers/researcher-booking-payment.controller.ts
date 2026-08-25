import {
	TEntityCrudOptions,
	TExtraCrudController,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller, Get, Param, Patch, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiBody, ApiTags } from "@nestjs/swagger";
import { FileCrudController } from "@/so/utils/crud/controllers/file-crud.controller";
import {
	CreateResearcherBookingPaymentDto,
	UpdateResearcherBookingPaymentDto,
} from "../dtos/researcher-booking-payment.dto";
import { ResearcherBookingPayment } from "@/so/entities/ticketing/researcher-booking-payment.entity";
import { ResearcherBookingPaymentService } from "../services/researcher-booking-payment.service";

const options: TEntityCrudOptions = {
	createDto: CreateResearcherBookingPaymentDto,
	updateDto: UpdateResearcherBookingPaymentDto,
	isFindAllPublic: true,
	isFindPublic: true,
};

@Controller({ path: "researcher-booking-payments", version: "1" })
@ApiTags("Ticketing : Researcher Booking Payment")
@ApiBearerAuth()
export class ResearcherBookingPaymentController extends TExtraCrudController<ResearcherBookingPayment>(
	options,
) {
	constructor(
		protected readonly researcherBookingPaymentService: ResearcherBookingPaymentService,
	) {
		super(researcherBookingPaymentService);
	}
}
