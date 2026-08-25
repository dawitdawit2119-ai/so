import {
	TExtraCrudController,
	type TEntityCrudOptions,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import {
	BadRequestException,
	Body,
	Controller,
	Get,
	Param,
	Patch,
	Post,
	Query,
	Req,
	UseGuards,
	UseInterceptors,
	UsePipes,
} from "@nestjs/common";
import {
	ApiBearerAuth,
	ApiBody,
	ApiOkResponse,
	ApiTags,
} from "@nestjs/swagger";
import { EmployeeService } from "../services/employee.service";
import {
	EmployeeDto,
	EmployeeParamsDto,
	EmployeeResponseDto,
	GenerateVerificationCodesDto,
	PositionEmployeeParamsDto,
} from "../dtos/employee.dto";
import { Employee } from "@/so/entities/iam/organization-structure/employee.entity";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { Position } from "@/so/entities/iam/organization-structure/position.entity";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { UploadUserDto, UploadUsersDto } from "../dtos/upload-csv.dto";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import {
	BulkCreateUsersAndPositionsDto,
	BulkUpsertPositionsDto,
} from "../dtos/upload-csv-2.dto";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { EPermissionKey } from "@/so/utils/enums/seed.enum";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { EmployeePosition } from "@/so/entities/iam/organization-structure/employee-position.entity";
import { plainToInstance } from "class-transformer";
import { EmployeePositionDto } from "../dtos/employee-position.dto";
import {
	ActiveEmployeePaginatedDto,
	EmployeePaginatedDto,
	EmployeePositionPaginatedDto,
} from "../dtos/employee-response.dto";
import { BulkCreateUsersAndPositionsResponseDto } from "../dtos/upload-csv-2.response.dto";
import { InjectPositionsAndTypesInterceptor } from "../interceptors/inject-positions-and-types.Interceptor";
import { EmployeePositionService } from "../services/employee-position.service";
import { User } from "@/so/entities/iam/user/user.entity";

const options: TEntityCrudOptions = {
	activityAudit: { objectType: "Employee" },
	createDto: EmployeeDto,
	updateDto: EmployeeDto,
};

@Controller({ path: "employees", version: "1" })
@ApiTags("Employees")
@ApiBearerAuth()
export class EmployeeController extends TExtraCrudController<Employee>(
	options,
) {
	constructor(
		private readonly roleService: EmployeeService,
		private readonly employeePositionService: EmployeePositionService,
	) {
		super(roleService);
	}

	@Get("my-unit/pending")
	@UseGuards(PermissionGuard([EPermissionKey.CREATE_EMPLOYEE]))
	@ApiPaginationQuery()
	async getMyUnitPendingEmployees(
		@CurrentUser() user: TCurrentUser,
		@QueryParams() query: QueryParamsDto<Employee>,
	) {
		return this.roleService.getMyUnitPendingEmployees(user, query);
	}

	@Post("my-unit/generate-verification-codes")
	@UseGuards(PermissionGuard([EPermissionKey.CREATE_EMPLOYEE]))
	@ApiBody({ type: GenerateVerificationCodesDto })
	async generateVerificationCodes(
		@Body() dto: GenerateVerificationCodesDto,
		@CurrentUser() user: TCurrentUser,
		@Req() req: any,
	) {
		return this.roleService.generateVerificationCodesForEmployees(
			dto.employeeIds,
			user,
			req,
		);
	}

	@Post("my-unit/send-verification-to-all-pending")
	@UseGuards(PermissionGuard([EPermissionKey.CREATE_EMPLOYEE]))
	async sendVerificationToMyUnitPending(
		@CurrentUser() user: TCurrentUser,
		@Req() req: any,
	) {
		return this.roleService.sendVerificationToMyUnitPending(
			user.employee.unitId,
			req,
		);
	}

	@Post("unit/:id/send-verification-to-all-pending")
	@UseGuards(PermissionGuard([EPermissionKey.CREATE_EMPLOYEE]))
	async sendVerificationToAUnitPending(
		@CurrentUser() user: TCurrentUser,
		@Param() idParamDto: IdParamDto,
		@Req() req: any,
	) {
		return this.roleService.sendVerificationToMyUnitPending(idParamDto.id, req);
	}

	@IsPublic()
	@Get("unassigned")
	@ApiPaginationQuery()
	async getUnassignedUsers(
		@QueryParams() query: QueryParamsDto<User>,
	): Promise<{ count: number; items: User[] }> {
		return await this.roleService.getUnassignedUsers(query);
	}

	@Get(":id/with-unit")
	@ApiPaginationQuery()
	async findAllWithUnit(
		@Param() param: IdParamDto,
		@Query() _: EmployeeParamsDto,
		@QueryParams() query: EmployeeParamsDto,
	): Promise<{ count: number; items: Employee[] }> {
		return await this.roleService.findAllWithUnit(param.id, query);
	}

	@Get(":id/active-with-unit")
	@ApiPaginationQuery()
	@ApiOkResponse({ type: () => ActiveEmployeePaginatedDto })
	async findActiveWithUnit(
		@Param() param: IdParamDto,
		@QueryParams() query: QueryParamsDto<Employee>,
	): Promise<{ count: number; items: Employee[] }> {
		return await this.roleService.findAllActiveWithUnit(param.id, query);
	}

	@Patch(":id/deactivate")
	@UseGuards(PermissionGuard([EPermissionKey.DEACTIVATE_EMPLOYEE]))
	async deactivateEmployee(
		@Param() param: IdParamDto,
		@CurrentUser() user: TCurrentUser,
	) {
		if (param.id === user.employee?.id) {
			throw new BadRequestException("You cannot deactivate your own account");
		}
		return await this.roleService.deactivateEmployee(param.id);
	}

	@Patch(":id/activate")
	@UseGuards(PermissionGuard([EPermissionKey.DEACTIVATE_EMPLOYEE]))
	async activateEmployee(@Param() param: IdParamDto) {
		return await this.roleService.activateEmployee(param.id);
	}

	@Patch(":id/accept")
	@UseGuards(PermissionGuard([EPermissionKey.ACTIVATE_EMPLOYEE]))
	async acceptEmployee(
		@Param() param: IdParamDto,
		@CurrentUser() user: TCurrentUser,
		@Req() req: any,
	) {
		return await this.employeePositionService.acceptEmployee(
			param.id,
			user,
			req,
		);
	}

	@Patch(":id/reject")
	@UseGuards(PermissionGuard([EPermissionKey.ACTIVATE_EMPLOYEE]))
	async rejectEmployee(
		@Param() param: IdParamDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.employeePositionService.rejectEmployee(param.id, user);
	}

	@Get("others/:id/with-unit")
	@ApiPaginationQuery()
	async findAllNotMeWithUnit(
		@Param() param: IdParamDto,
		@QueryParams() query: QueryParamsDto<Employee>,
		@CurrentUser() user: TCurrentUser,
	): Promise<{ count: number; items: Employee[] }> {
		return await this.roleService.findAllNotMeWithUnit(param.id, user, query);
	}

	@Get("archived/:id/with-unit")
	@ApiPaginationQuery()
	@ApiOkResponse({ type: () => EmployeePaginatedDto })
	// @UseGuards(PermissionGuard([EPermissionKey.CAN_CHANGE_USERS_PROFILE]))
	async findArchivedUnit(
		@Param() param: IdParamDto,
		@QueryParams() query: QueryParamsDto<Employee>,
	): Promise<{ count: number; items: EmployeeResponseDto[] }> {
		const employeePositions = await this.roleService.findArchivedWithUnit(
			param.id,
			query,
		);
		return {
			count: employeePositions.count,
			items: plainToInstance(EmployeeResponseDto, employeePositions.items, {
				excludeExtraneousValues: true, // ✅ only fields with @Expose
			}),
		};
	}

	@Get(":id/by-organization")
	@ApiPaginationQuery()
	async findAllByOrganization(
		@Param() param: IdParamDto,
		@QueryParams() query: QueryParamsDto<Employee>,
	): Promise<{ count: number; items: Employee[] }> {
		return await this.roleService.findAllByOrganization(param.id, query);
	}

	@Post("upload-user-csv")
	@UseGuards(PermissionGuard([EPermissionKey.CAN_UPLOAD_USER_CSV]))
	async uploadUserCSV(
		@Body() itemData: UploadUsersDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.roleService.uploadUserCSV(itemData.users, user);
	}

	@Post("upload-user-csv-2")
	@UseInterceptors(InjectPositionsAndTypesInterceptor)
	@UseGuards(PermissionGuard([EPermissionKey.CAN_UPLOAD_USER_CSV]))
	@ApiBody({ type: BulkCreateUsersAndPositionsDto })
	async uploadUserCSV2(
		@Body() itemData: BulkCreateUsersAndPositionsDto,
		@CurrentUser() user: TCurrentUser,
		@Req() req: any,
	) {
		return await this.roleService.uploadUserCSV2(itemData, user, req);
	}

	@Post("upsert-users-with-positions")
	@UseInterceptors(InjectPositionsAndTypesInterceptor)
	@UseGuards(PermissionGuard([EPermissionKey.CAN_UPLOAD_USER_CSV]))
	@ApiBody({ type: BulkCreateUsersAndPositionsDto })
	async upsertUsersWithPositions(
		@Body() itemData: BulkCreateUsersAndPositionsDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.roleService.associateExistingUsersToPositionsCSV2(
			itemData,
			user,
		);
	}

	@Post("upload-position-csv-2")
	@UseInterceptors(InjectPositionsAndTypesInterceptor)
	@UseGuards(PermissionGuard([EPermissionKey.CAN_UPLOAD_USER_CSV]))
	@ApiBody({ type: BulkUpsertPositionsDto })
	async uploadPositionCSV2(@Body() itemData: BulkUpsertPositionsDto) {
		return await this.roleService.upsertPositionsCSV2(itemData);
	}

	@Get("export-user-data/:id")
	@ApiOkResponse({ type: BulkCreateUsersAndPositionsResponseDto })
	@UseGuards(PermissionGuard([EPermissionKey.CAN_EXPORT_UNIT_USER]))
	async exportUnitUsers(@Param() idParamDto: IdParamDto) {
		return await this.roleService.exportUsersAndPositions(idParamDto.id);
	}

	@Get("scoped")
	@ApiPaginationQuery()
	async getScopedEmployees(
		@CurrentUser() user: TCurrentUser,
		@QueryParams({
			order: { employeePositions: { position: { rank: "ASC" } } },
		})
		query: QueryParamsDto<Employee>,
	) {
		return await this.roleService.getScopedEmployees(user, query);
	}

	@Get("immediate-child")
	async getImmediateChild(
		@CurrentUser() user: TCurrentUser,
		@QueryParams({
			order: { employeePositions: { position: { rank: "ASC" } } },
		})
		query: QueryParamsDto<Employee>,
	) {
		return await this.roleService.getImmediateChildEmployees(user, query);
	}

	@Get("position-employees")
	async getPositionEmployees(
		@CurrentUser() user: TCurrentUser,
		@Query() queryParams: PositionEmployeeParamsDto,
		@QueryParams({
			order: { employeePositions: { position: { rank: "ASC" } } },
		})
		query: QueryParamsDto<Employee>,
	) {
		return await this.roleService.getImmediateChildEmployees(
			user,
			query,
			queryParams.positionId,
		);
	}

	@Get(":id/positions")
	@ApiPaginationQuery()
	async findPositionsByEmployee(
		@Param() { id }: IdParamDto,
		@QueryParams() query: QueryParamsDto<Position>,
	): Promise<{ count: number; items: Position[] }> {
		return await this.roleService.findPositionsByEmployeeId(id, query);
	}
}
