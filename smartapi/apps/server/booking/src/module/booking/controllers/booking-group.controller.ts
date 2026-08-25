import { type TEntityCrudOptions } from "@/so/utils/crud/controllers/extra-crud.controller";
import {
	Body,
	Controller,
	Get,
	Param,
	Patch,
	Post,
	Put,
	UseGuards,
} from "@nestjs/common";
import { ApiBody, ApiTags } from "@nestjs/swagger";
import { TEntityCrudController } from "@/so/utils/crud/controllers/entity-crud.controller";
import { BookingGroupService } from "../services/booking-group.service";
import { BookingGroup } from "@/so/entities/booking/booking-group.entity";
import { BookingGroupDto } from "../dtos/booking-group.dto";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { validateDto } from "@/so/utils/crud/dtos/validate.dto";
import { CurrentTenant } from "@/so/modules/auth/decorators/tenant.decorator";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

const options: TEntityCrudOptions = {
	createDto: BookingGroupDto,
	updateDto: BookingGroupDto,
};

@Controller({ path: "booking-groups", version: "1" })
@ApiTags("Booking: Booking Groups")
export class BookingGroupController extends TEntityCrudController<BookingGroup>(
	options,
) {
	constructor(private readonly bookingGroupService: BookingGroupService) {
		super(bookingGroupService);
	}

	@Post()
	@ApiBody({ type: BookingGroupDto })
	async create(
		@Body() itemData: BookingGroupDto,
		@CurrentUser() user: TCurrentUser,
		@CurrentTenant() tenantId: string,
	) {
		itemData.tenantId = tenantId;
		if (options?.createDto) await validateDto(options.createDto, itemData);
		return await this.bookingGroupService.create(itemData, user);
	}

	@Put("/:id")
	@ApiBody({ type: BookingGroupDto })
	async update(
		@Param() idParamDto: IdParamDto,
		@Body() itemData: BookingGroupDto,
		@CurrentUser() user: TCurrentUser,
		@CurrentTenant() tenantId: string,
	) {
		itemData.tenantId = tenantId;
		if (options?.updateDto) await validateDto(options.updateDto, itemData);
		return await this.bookingGroupService.update(idParamDto.id, itemData, user);
	}

	@Get()
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard(options.findAllPermission))
	async findAll(
		@QueryParams() query: QueryParamsDto<BookingGroup>,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.bookingGroupService.findAllSubmitted(user, query);
	}

	@Get("mine")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard(options.findAllPermission))
	async findAllMine(
		@QueryParams() query: QueryParamsDto<BookingGroup>,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.bookingGroupService.findAllMine(user, query);
	}

	@Patch("submit/:id")
	@UseGuards(PermissionGuard(options?.updatePermission))
	@ApiBody({ type: BookingGroupDto })
	async submit(
		@Param() idParamDto: IdParamDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.bookingGroupService.submitBookingGroup(
			idParamDto.id,
			user,
		);
	}

	@Patch("confirm/:id")
	@UseGuards(PermissionGuard(options?.updatePermission))
	@ApiBody({ type: BookingGroupDto })
	async confirm(
		@Param() idParamDto: IdParamDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.bookingGroupService.confirmBookingGroup(
			idParamDto.id,
			user,
		);
	}

	@Patch("reject/:id")
	@UseGuards(PermissionGuard(options?.updatePermission))
	@ApiBody({ type: BookingGroupDto })
	async reject(
		@Param() idParamDto: IdParamDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.bookingGroupService.rejectBookingGroup(
			idParamDto.id,
			user,
		);
	}

	@Get("submitted")
	async findSubmittedBooking(
		@CurrentTenant() tenantId: string,
		@QueryParams() query?: QueryParamsDto<BookingGroup>,
	) {
		return await this.bookingGroupService.findSubmittedBookingGroup(
			tenantId,
			query,
		);
	}
}
