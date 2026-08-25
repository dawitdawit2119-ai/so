import { Staff } from "@/so/entities/chronicle/cms/staff.entity";
import { TEntityCrudOptions } from "@/so/utils/crud/controllers/extra-crud.controller";
import { Body, Controller, Get, Post, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiBody, ApiTags } from "@nestjs/swagger";
import { CreateStaffDto, StaffParams, UpdateStaffDto } from "../dtos/staff.dto";
import { StaffService } from "../services/staff.service";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { OptionalCurrentTenant } from "@/so/modules/auth/decorators/tenant.decorator";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { FileCrudController } from "@/so/utils/crud/controllers/file-crud.controller";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

const options: TEntityCrudOptions = {
	createDto: CreateStaffDto,
	updateDto: UpdateStaffDto,
	isCreatePublic: true,
};

@Controller({ path: "staff", version: "1" })
@ApiTags("CMS: Staff")
@ApiBearerAuth()
export class StaffController extends FileCrudController<Staff>(options) {
	constructor(protected readonly staffService: StaffService) {
		super(staffService);
	}

	@Post()
	@UseGuards(PermissionGuard(options?.createPermission))
	@ApiBody({ type: CreateStaffDto })
	async create(
		@Body() itemData: CreateStaffDto,
		@OptionalCurrentTenant() tenantId: string,
		@CurrentUser() user: TCurrentUser,
	) {
		if (tenantId) {
			itemData.tenantId = tenantId;
		}
		itemData.unitId = user.employee.unitId;
		return await this.staffService.create(itemData, user);
	}

	@Get("/list-with-presigned")
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async findAllStaffWithPresigned(
		@QueryParams() query: QueryParamsDto<Staff>,
		@CurrentUser() user: TCurrentUser,
		@Query() staffParams: StaffParams,
	) {
		return await this.staffService.findAllStaffWithPresigned(
			query,
			staffParams,
			user.employee.unitId,
		);
	}
}
