import { TEntityCrudOptions } from "@/so/utils/crud/controllers/extra-crud.controller";
import {
	BadRequestException,
	Body,
	Controller,
	Get,
	Param,
	Post,
	Req,
	UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiBody, ApiTags } from "@nestjs/swagger";
import {
	CreateTicketBookingDto,
	TicketBookingAccessNumberDto,
	UpdateTicketBookingDto,
} from "../dtos/ticket-booking.dto";
import { TEntityCrudController } from "@/so/utils/crud/controllers/entity-crud.controller";
import { TicketBooking } from "@/so/entities/ticketing/ticket-booking.entity";
import { TicketBookingService } from "../services/ticket-booking.service";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { getRefererDomain } from "@/so/utils/services/domain";
import { Request } from "express";

const options: TEntityCrudOptions = {
	createDto: CreateTicketBookingDto,
	updateDto: UpdateTicketBookingDto,
	isFindPublic: true,
};

@Controller({ path: "ticket-bookings", version: "1" })
@ApiTags("Ticketing: Ticket Booking")
@ApiBearerAuth()
export class TicketBookingController extends TEntityCrudController<TicketBooking>(
	options,
) {
	constructor(protected readonly ticketBookingService: TicketBookingService) {
		super(ticketBookingService);
	}

	@Post()
	@IsPublic(true)
	@ApiBody({ type: CreateTicketBookingDto })
	async create(
		@Body() itemData: CreateTicketBookingDto,
		@CurrentUser() user: TCurrentUser,
	) {
		if (
			!itemData.ticketBookingVisitors ||
			itemData.ticketBookingVisitors.length === 0
		) {
			throw new BadRequestException("No visitors provided");
		}
		return await this.ticketBookingService.create(itemData, user);
	}

	@Get("/access-number/:accessNumber")
	@IsPublic()
	async findByAccessNumber(@Param() param: TicketBookingAccessNumberDto) {
		return await this.ticketBookingService.findByAccessNumber(
			param.accessNumber,
		);
	}

	@Get(":id/generate-qr")
	@IsPublic()
	async generateQRCode(@Param() param: IdParamDto, @Req() req: Request) {
		return await this.ticketBookingService.generateQRBase64(
			param.id,
			getRefererDomain(req),
		);
	}
}
