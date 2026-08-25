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
	Req,
	UseGuards,
} from "@nestjs/common";
import { ApiBody, ApiQuery, ApiTags } from "@nestjs/swagger";
import {
	AddReferenceNumberDto,
	CreateUnitAdminDto,
	CurrentUnitEmployeesQueryDto,
	RelateUnitToUnitDto,
	UnitDto,
	UpdatePeopleOperationDto,
} from "../dtos/unit.dto";
import { UnitService } from "../services/unit.service";
import { TExtraCrudController } from "@/so/utils/crud/controllers/extra-crud.controller";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { GetOrgStrParam } from "../dtos/sharepoint.dto";
import { Unit } from "@/so/entities/iam/organization-structure/unit.entity";
import { Employee } from "@/so/entities/iam/organization-structure/employee.entity";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { EPermissionKey } from "@/so/utils/enums/seed.enum";
import { CreateOrganizationAdminDto } from "../dtos/organization.dto";
import { EIamPermissionKey } from "@/so/utils/enums/iam/iam.permission.enum";
import { EPReferredLanguage } from "@/so/utils/enums/statuses/record-type.enum";
import { ActivityAudit } from "@/so/modules/mezgeb";

const options: TEntityCrudOptions = {
	activityAudit: { objectType: "Unit" },
	createDto: UnitDto,
	updateDto: UnitDto,
	createPermission: [EIamPermissionKey.CREATE_UNIT],
	updatePermission: [EIamPermissionKey.UPDATE_UNIT],
	deletePermission: [EIamPermissionKey.DELETE_UNIT],
	softDeletePermission: [EIamPermissionKey.DELETE_UNIT],
	archivePermission: [EIamPermissionKey.DELETE_UNIT],
	hasArchive: true,
	hasSoftDelete: true,
};

@Controller({ path: "units", version: "1" })
@ApiTags("Units")
export class UnitController extends TExtraCrudController<Unit>(options) {
	constructor(private readonly roleService: UnitService) {
		super(roleService);
	}

	@Get("/:id/hierarchy")
	async findAllHierarchy(@Param() param: IdParamDto) {
		return await this.roleService.findUnitHierarchy(param.id);
	}

	@Get("/current/:id/employees")
	@ApiQuery({
		name: "preferredLanguage",
		required: false,
		enum: EPReferredLanguage,
		description:
			"Sort employees by employee.name JSONB for this locale (default: am)",
	})
	async findCurrentEmployees(
		@Param() param: IdParamDto,
		@Query() query?: CurrentUnitEmployeesQueryDto,
	): Promise<Employee[]> {
		return await this.roleService.findCurrentEmployees(
			param.id,
			query?.preferredLanguage,
		);
	}

	@Get("my-branches")
	@ApiPaginationQuery()
	async getMyContextUnits(
		@CurrentUser() user: TCurrentUser,
		@QueryParams() query?: QueryParamsDto<Unit>,
	) {
		return await this.roleService.getMyContextUnits(user, query);
	}

	@Get("/not-mine")
	@ApiPaginationQuery()
	async findUnitsOtherThanMine(
		@CurrentUser() user: TCurrentUser,
		@QueryParams() query?: QueryParamsDto<Unit>,
	): Promise<any> {
		return await this.roleService.findUnitsOtherThanMine(user, query);
	}

	@Patch("add-reference-number-prefix/:id")
	@ActivityAudit({
		objectType: "Unit",
		eventType: "unit.reference_number_prefix_added",
	})
	async addReferenceNumberPrefix(
		@Param() param: IdParamDto,
		@Body() body: AddReferenceNumberDto,
	) {
		return await this.roleService.addReferenceNumberPrefix(param.id, body);
	}

	@Post("unit-admin")
	@ApiBody({ type: CreateUnitAdminDto })
	@UseGuards(PermissionGuard([EPermissionKey.MANAGE_UNIT_ADMIN]))
	@ActivityAudit({ objectType: "Unit", eventType: "unit.admin_created" })
	async createUnitAdmin(
		@Body() payload: CreateUnitAdminDto,
		@CurrentUser() user: TCurrentUser,
		@Req() req: any,
	) {
		await this.roleService.createUnitAdmin(payload, user, req);
	}

	@Post("people-operation")
	@ApiBody({ type: CreateUnitAdminDto })
	@UseGuards(PermissionGuard([EPermissionKey.MANAGE_UNIT_ADMIN]))
	async createPeopleOperation(
		@Body() payload: CreateUnitAdminDto,
		@CurrentUser() user: TCurrentUser,
		@Req() req: any,
	) {
		await this.roleService.createPeopleOperation(payload, user, req);
	}

	@Get("people-operation")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard([EPermissionKey.CREATE_EMPLOYEE]))
	async getMyPeopleOperation(
		@CurrentUser() user: TCurrentUser,
		@QueryParams() query: QueryParamsDto<Employee>,
	) {
		return await this.roleService.getPeopleOperationUsers(
			user.employee.unitId,
			query,
		);
	}

	@Get("people-operation/:id")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard([EPermissionKey.CREATE_EMPLOYEE]))
	async getPeopleOperationByUnit(
		@QueryParams() query: QueryParamsDto<Employee>,
		@Param() param: IdParamDto,
	) {
		return await this.roleService.getPeopleOperationUsers(param.id, query);
	}

	@Patch("people-operation/:id")
	@ApiBody({ type: UpdatePeopleOperationDto })
	@UseGuards(PermissionGuard([EPermissionKey.CREATE_EMPLOYEE]))
	@ActivityAudit({
		objectType: "Unit",
		eventType: "unit.people_operation_updated",
	})
	async updatePeopleOperation(
		@Param() param: IdParamDto,
		@Body() payload: UpdatePeopleOperationDto,
	) {
		return await this.roleService.updatePeopleOperation(param.id, payload);
	}

	@Put("people-operation/:id")
	@ApiBody({ type: UpdatePeopleOperationDto })
	@UseGuards(PermissionGuard([EPermissionKey.CREATE_EMPLOYEE]))
	@ActivityAudit({
		objectType: "Unit",
		eventType: "unit.people_operation_updated",
	})
	async putPeopleOperation(
		@Param() param: IdParamDto,
		@Body() payload: UpdatePeopleOperationDto,
	) {
		return await this.roleService.updatePeopleOperation(param.id, payload);
	}

	@Get(":id/requirement-satisfied")
	@UseGuards(PermissionGuard(options?.findPermission))
	async checkIfRequirementSatisfied(@Param() idParamDto: IdParamDto) {
		return await this.roleService.checkIfRequirementSatisfied(idParamDto.id);
	}

	@Patch("relate-unit-to-unit")
	@ApiBody({ type: RelateUnitToUnitDto })
	// @UseGuards(PermissionGuard([EPermissionKey.MANAGE_UNIT_ADMIN]))
	@ActivityAudit({ objectType: "Unit", eventType: "unit.related_to_unit" })
	async relateUnitToUnit(@Body() payload: RelateUnitToUnitDto) {
		await this.roleService.relateUnitToUnit(payload);
	}

	@Get("child-units/:id")
	@ApiPaginationQuery()
	async findChildUnits(
		@Param() param: IdParamDto,
		@QueryParams() query: QueryParamsDto<Unit>,
	) {
		return await this.roleService.findChildrenUnits(param.id, query);
	}

	@Get("my-admin-units/organization/:id")
	@ApiPaginationQuery()
	async getMyAdminUnits(
		@CurrentUser() user: TCurrentUser,
		@Param() param: IdParamDto,
		@QueryParams() query: QueryParamsDto<Unit>,
	) {
		return await this.roleService.getMyAdminUnits(user, param.id, query);
	}

	@Get("my-admin-units-v2/organization/:id")
	@UseGuards(PermissionGuard([EPermissionKey.CREATE_EMPLOYEE]))
	@ApiPaginationQuery()
	async getMyPeopleOperationUnits(
		@CurrentUser() user: TCurrentUser,
		@Param() param: IdParamDto,
		@QueryParams() query: QueryParamsDto<Unit>,
	) {
		return await this.roleService.getMyPeopleOperationUnits(
			user,
			param.id,
			query,
		);
	}

	@Get("unit-admins/:id")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard([EPermissionKey.MANAGE_UNIT_ADMIN]))
	async getUnitAdmin(
		@QueryParams() query: QueryParamsDto<Employee>,
		@Param() param: IdParamDto,
	) {
		return await this.roleService.getUnitAdminUsers(param.id, query);
	}

	@Get("people-operations/:id")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard([EPermissionKey.MANAGE_UNIT_ADMIN]))
	async getPeopleOperations(
		@QueryParams() query: QueryParamsDto<Employee>,
		@Param() param: IdParamDto,
	) {
		return await this.roleService.getUnitPeopleOperationUsers(param.id, query);
	}
}
