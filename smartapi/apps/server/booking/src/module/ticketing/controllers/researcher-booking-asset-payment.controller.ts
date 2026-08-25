import {
	TEntityCrudOptions,
	TExtraCrudController,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller, Get, Param, Patch, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiBody, ApiTags } from "@nestjs/swagger";
import { FileCrudController } from "@/so/utils/crud/controllers/file-crud.controller";
import {
	CreateResearcherBookingAssetPaymentDto,
	UpdateResearcherBookingAssetPaymentDto,
} from "../dtos/researcher-booking-asset-payment.dto";
import { ResearcherBookingAssetPayment } from "@/so/entities/ticketing/researcher-booking-asset-payment.entity";
import { ResearcherBookingAssetPaymentService } from "../services/researcher-booking-asset-payment.service";

const options: TEntityCrudOptions = {
	createDto: CreateResearcherBookingAssetPaymentDto,
	updateDto: UpdateResearcherBookingAssetPaymentDto,
	isFindAllPublic: true,
	isFindPublic: true,
};

@Controller({ path: "researcher-booking-asset-payments", version: "1" })
@ApiTags("Ticketing : Researcher Booking Asset Payment")
@ApiBearerAuth()
export class ResearcherBookingAssetPaymentController extends TExtraCrudController<ResearcherBookingAssetPayment>(
	options,
) {
	constructor(
		protected readonly researcherBookingAssetPaymentService: ResearcherBookingAssetPaymentService,
	) {
		super(researcherBookingAssetPaymentService);
	}
}
