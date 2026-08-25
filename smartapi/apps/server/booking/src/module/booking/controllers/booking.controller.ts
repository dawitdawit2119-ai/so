import { type TEntityCrudOptions } from "@/so/utils/crud/controllers/entity-crud.controller";
import {
	Body,
	Controller,
	Get,
	Param,
	Patch,
	Post,
	Put,
	Query,
	UseGuards,
} from "@nestjs/common";
import type { Role } from "@/so/entities/iam/user/role.entity";
import { ApiBody, ApiTags } from "@nestjs/swagger";
import { BookingDto } from "../dtos/booking.dto";
import { BookingService } from "../services/booking.service";
import { TExtraCrudController } from "@/so/utils/crud/controllers/extra-crud.controller";
import { Booking } from "@/so/entities/booking/booking.entity";
import {
	BookingQueryParamsDto,
	BookingQueryWithStatusDto,
} from "../dtos/booking-query.dto";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { validateDto } from "@/so/utils/crud/dtos/validate.dto";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { CurrentTenant } from "@/so/modules/auth/decorators/tenant.decorator";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { BookingSchedule } from "@/so/entities/booking/booking-schedule.entity";

const options: TEntityCrudOptions = {
	createDto: BookingDto,
	updateDto: BookingDto,
};

@Controller({ path: "bookings", version: "1" })
@ApiTags("Booking: Bookings")
export class BookingController extends TExtraCrudController<Booking>(options) {
	constructor(private readonly bookingService: BookingService) {
		super(bookingService);
	}

	@Get("find-booking-of-a-resource/:id")
	async findBookingOfAResource(
		@Param() idParamDto: IdParamDto,
		@Query() payload: BookingQueryParamsDto,
		@QueryParams() query?: QueryParamsDto<BookingSchedule>,
	) {
		return await this.bookingService.findBookingOfAResource(
			idParamDto.id,
			payload,
			query,
		);
	}

	@Get("/list/:id/booking-group")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async findAll(
		@Param() param: IdParamDto,
		@QueryParams() query: QueryParamsDto<Booking>,
	) {
		return await this.bookingService.findAllByGroupId(param.id, query);
	}

	@Get("")
	async findAllWithFilter(
		@Query() payload: BookingQueryWithStatusDto,
		@QueryParams() query?: QueryParamsDto<Booking>,
	) {
		return await this.bookingService.findBookingsOfTenant(payload, query);
	}

	@Get("confirmed/:id")
	async findConfirmedBooking(
		@Param() idParamDto: IdParamDto,
		@CurrentUser() user: TCurrentUser,
		@QueryParams() query?: QueryParamsDto<BookingSchedule>,
	) {
		return await this.bookingService.findConfirmedBooking(
			idParamDto.id,
			user,
			query,
		);
	}

	@Get("my-bookings")
	async findMyBookings(
		@CurrentUser() user: TCurrentUser,
		@QueryParams() query?: QueryParamsDto<Booking>,
	) {
		return await this.bookingService.findMyBookings(user, query);
	}

	@Post()
	@UseGuards(PermissionGuard(options?.createPermission))
	@ApiBody({ type: BookingDto })
	async create(
		@Body() itemData,
		@CurrentUser() user: TCurrentUser,
		@CurrentTenant() tenantId: string,
	) {
		if (BookingDto) await validateDto(options.createDto, itemData);
		return await this.bookingService.createBooking(itemData, user, tenantId);
	}

	@Put("/:id")
	@UseGuards(PermissionGuard(options?.updatePermission))
	@ApiBody({ type: BookingDto })
	async update(
		@Param() idParamDto: IdParamDto,
		@Body() itemData,
		@CurrentUser() user: TCurrentUser,
	) {
		if (BookingDto) await validateDto(options.updateDto, itemData);
		return await this.bookingService.updateBooking(
			idParamDto.id,
			itemData,
			user,
		);
	}
}
