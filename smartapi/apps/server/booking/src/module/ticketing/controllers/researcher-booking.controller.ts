import {
	TEntityCrudOptions,
	TExtraCrudController,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller, Get, Param, Patch, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiBody, ApiTags } from "@nestjs/swagger";
import { FileCrudController } from "@/so/utils/crud/controllers/file-crud.controller";
import {
	CreateResearcherBookingDto,
	UpdateResearcherBookingDto,
} from "../dtos/researcher-booking.dto";
import { ResearcherBooking } from "@/so/entities/ticketing/researcher-booking.entity";
import { ResearcherBookingService } from "../services/researcher-booking.service";

const options: TEntityCrudOptions = {
	createDto: CreateResearcherBookingDto,
	updateDto: UpdateResearcherBookingDto,
	isFindAllPublic: true,
	isFindPublic: true,
};

@Controller({ path: "researcher-bookings", version: "1" })
@ApiTags("Ticketing : Researcher Booking")
@ApiBearerAuth()
export class ResearcherBookingController extends TExtraCrudController<ResearcherBooking>(
	options,
) {
	constructor(
		protected readonly ResearcherBookingService: ResearcherBookingService,
	) {
		super(ResearcherBookingService);
	}
}
