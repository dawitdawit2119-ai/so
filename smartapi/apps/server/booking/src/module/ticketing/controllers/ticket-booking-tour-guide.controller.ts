import { TEntityCrudOptions } from "@/so/utils/crud/controllers/extra-crud.controller";
import { Body, Controller, Param, Put } from "@nestjs/common";
import { ApiBearerAuth, ApiBody, ApiTags } from "@nestjs/swagger";
import {
	CreateTicketBookingTourGuideDto,
	RateTicketBookingTourGuidDto,
	UpdateTicketBookingTourGuideDto,
} from "../dtos/ticket-booking-tour-guide.dto";
import { TExtraCrudController } from "@/so/utils/crud/controllers/extra-crud.controller";
import { TicketBookingTourGuide } from "@/so/entities/ticketing/ticket-booking-tour-guide.entity";
import { TicketBookingTourGuideService } from "../services/ticket-booking-tour-guide.service";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";

const options: TEntityCrudOptions = {
	createDto: CreateTicketBookingTourGuideDto,
	updateDto: UpdateTicketBookingTourGuideDto,
};

@Controller({ path: "ticket-booking-tour-guides", version: "1" })
@ApiTags("Ticketing: Ticket Booking Tour Guide")
@ApiBearerAuth()
export class TicketBookingTourGuideController extends TExtraCrudController<TicketBookingTourGuide>(
	options,
) {
	constructor(
		protected readonly ticketBookingTourGuideService: TicketBookingTourGuideService,
	) {
		super(ticketBookingTourGuideService);
	}

	@Put("/:id/rating")
	@ApiBody({ type: RateTicketBookingTourGuidDto })
	async rateTourGuide(
		@Param() param: IdParamDto,
		@Body() body: RateTicketBookingTourGuidDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.ticketBookingTourGuideService.update(
			param.id,
			body,
			user,
		);
	}
}
