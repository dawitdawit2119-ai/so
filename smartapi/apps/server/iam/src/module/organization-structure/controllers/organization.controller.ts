import {
	TEntityCrudController,
	type TEntityCrudOptions,
} from "@/so/utils/crud/controllers/entity-crud.controller";
import {
	Body,
	Controller,
	Get,
	Param,
	Patch,
	Post,
	Query,
	Req,
	UseGuards,
} from "@nestjs/common";
import { ApiBody, ApiQuery, ApiTags } from "@nestjs/swagger";
import { OrganizationService } from "../services/organization.service";
import {
	CreateOrganizationAdminDto,
	OrganizationDto,
} from "../dtos/organization.dto";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { Organization } from "@/so/entities/iam/organization-structure/organization.entity";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { Employee } from "@/so/entities/iam/organization-structure/employee.entity";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";
import { EPermissionKey } from "@/so/utils/enums/seed.enum";
import { CreateBranchUnitDto } from "../dtos/unit.dto";
import { EIamPermissionKey } from "@/so/utils/enums/iam/iam.permission.enum";
import { ActivityAudit } from "@/so/modules/mezgeb";

const options: TEntityCrudOptions = {
	activityAudit: { objectType: "Organization" },
	createDto: OrganizationDto,
	updateDto: OrganizationDto,
	createPermission: [EPermissionKey.CREATE_ORGANIZATION],
	findAllPermission: [EIamPermissionKey.FIND_ALL_ORGANIZATION],
	deletePermission: [EIamPermissionKey.DELETE_ORGANIZATION],
	updatePermission: [EIamPermissionKey.UPDATE_ORGANIZATION],
	softDeletePermission: [EIamPermissionKey.DELETE_ORGANIZATION],
	archivePermission: [EIamPermissionKey.DELETE_ORGANIZATION],
	hasArchive: true,
	hasSoftDelete: true,
};

@Controller({ path: "organizations", version: "1" })
@ApiTags("Organizations")
export class OrganizationController extends TEntityCrudController<Organization>(
	options,
) {
	constructor(private readonly roleService: OrganizationService) {
		super(roleService);
	}

	@Get(":id/report")
	async getOrganizationReport(@Param() param: IdParamDto) {
		return await this.roleService.getOrganizationReport(param.id);
	}

	@Get(":id/report/:unitId/unit")
	async getOrganizationReportByUnit(
		@Param() param: IdParamDto,
		@Param("unitId") unitId: string,
	) {
		return await this.roleService.getOrganizationReportByUnit(param.id, unitId);
	}

	@Post("")
	@ApiBody({ type: OrganizationDto })
	@UseGuards(PermissionGuard([EPermissionKey.CREATE_ORGANIZATION]))
	@ActivityAudit({
		objectType: "Organization",
		eventType: "organization.created",
	})
	async create(@Body() payload: OrganizationDto) {
		return await this.roleService.create(payload);
	}

	@Post("branch")
	@ApiBody({ type: CreateBranchUnitDto })
	@UseGuards(PermissionGuard([EPermissionKey.CREATE_ORGANIZATION]))
	@ActivityAudit({
		objectType: "Organization",
		eventType: "organization.branch_created",
	})
	async createBranchOrganization(@Body() payload: CreateBranchUnitDto) {
		return await this.roleService.createBranchOrganization(payload);
	}

	@Get(":id/children")
	async getChildrenOrganizations(@Param() param: IdParamDto) {
		return await this.roleService.getChildrenOrganizations(param.id);
	}

	@Get("/filter")
	@IsPublic()
	@ApiPaginationQuery()
	@ApiQuery({
		name: "name",
		required: false,
	})
	async findAllWithFilter(
		@QueryParams() query: QueryParamsDto<Organization>,
		@Query("name") name?: string,
		@Query("organizationTypeKey") organizationTypeKey?: string,
	) {
		return await this.roleService.findAllWithFilter(
			query,
			name,
			organizationTypeKey,
		);
	}

	@Get("/with-admin-flag")
	@ApiPaginationQuery()
	@ApiQuery({
		name: "name",
		required: false,
	})
	async getOrganizationWithAdminFlag(
		@QueryParams() query: QueryParamsDto<Organization>,
		@Query("name") name?: string,
	) {
		return await this.roleService.getOrganizationWithAdminFlag(query, name);
	}

	@Get("current/:id/employees")
	@ApiPaginationQuery()
	async getEmployeesByPositionId(@Param() param: IdParamDto): Promise<any> {
		return await this.roleService.getEmployeesUnderOrganization(param.id);
	}

	@Patch("/:id/activate")
	@UseGuards(PermissionGuard([EPermissionKey.ACTIVATE_ORGANIZATION]))
	@ActivityAudit({
		objectType: "Organization",
		eventType: "organization.activated",
	})
	async activateOrganization(@Param() param: IdParamDto) {
		return await this.roleService.activateOrganization(param.id);
	}

	@Patch("/:id/debar")
	@UseGuards(PermissionGuard([EPermissionKey.DEBAR_ORGANIZATION]))
	@ActivityAudit({
		objectType: "Organization",
		eventType: "organization.debarred",
	})
	async debarOrganization(@Param() param: IdParamDto) {
		return await this.roleService.debarOrganization(param.id);
	}

	@Post("org-admin")
	@ApiBody({ type: CreateOrganizationAdminDto })
	// @UseGuards(PermissionGuard([EPermissionKey.MANAGE_ORGANIZATION_ADMIN]))
	@ActivityAudit({
		objectType: "Organization",
		eventType: "organization.admin_created",
	})
	async createOrgAdmin(
		@Body() payload: CreateOrganizationAdminDto,
		@CurrentUser() user: TCurrentUser,
		@Req() req: any,
	) {
		await this.roleService.createOrganizationAdmin(payload, user, req);
	}

	@Post("people-operation")
	@ApiBody({ type: CreateOrganizationAdminDto })
	@UseGuards(PermissionGuard([EPermissionKey.MANAGE_ORGANIZATION_ADMIN]))
	async createPeopleOperation(
		@Body() payload: CreateOrganizationAdminDto,
		@CurrentUser() user: TCurrentUser,
		@Req() req: any,
	) {
		await this.roleService.createPeopleOperation(payload, user, req);
	}

	@Get("people-operation/:id")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard([EPermissionKey.CREATE_EMPLOYEE]))
	async getPeopleOperation(
		@QueryParams() query: QueryParamsDto<Employee>,
		@Param() param: IdParamDto,
	) {
		return await this.roleService.getPeopleOperationUsers(param.id, query);
	}

	@Get("org-admins/:id")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard([EPermissionKey.MANAGE_ORGANIZATION_ADMIN]))
	async getOrgAdmin(
		@QueryParams() query: QueryParamsDto<Employee>,
		@Param() param: IdParamDto,
	) {
		return await this.roleService.getOrganizationAdminUsers(param.id, query);
	}

	@Get("people-operations/:id")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard([EPermissionKey.MANAGE_ORGANIZATION_ADMIN]))
	async getPeopleOperations(
		@QueryParams() query: QueryParamsDto<Employee>,
		@Param() param: IdParamDto,
	) {
		return await this.roleService.getOrganizationPeopleOperationUsers(
			param.id,
			query,
		);
	}

	@Get("all-admins/:id")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard([EPermissionKey.MANAGE_ORGANIZATION_ADMIN]))
	async getAllAdminUsersByOrganization(
		@QueryParams() query: QueryParamsDto<Employee>,
		@Param() param: IdParamDto,
	) {
		return await this.roleService.getAllAdminUsersByOrganization(
			param.id,
			query,
		);
	}

	@Get("record-receiving")
	@ApiPaginationQuery()
	@IsPublic()
	async getRecordReceivingOrganizations(
		@QueryParams() query: QueryParamsDto<Employee>,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.roleService.getRecordReceiverOrganizations(query, user);
	}

	@Get("my-admin-organizations")
	@ApiPaginationQuery()
	async getMyAdminOrganizations(
		@CurrentUser() user: TCurrentUser,
		@QueryParams() query: QueryParamsDto<Organization>,
	) {
		return await this.roleService.getMyAdminOrganizations(user, query);
	}

	@Get("my-admin-organizations-v2")
	@UseGuards(PermissionGuard([EPermissionKey.CREATE_EMPLOYEE]))
	@ApiPaginationQuery()
	async getMyPeopleOperationOrganizations(
		@CurrentUser() user: TCurrentUser,
		@QueryParams() query: QueryParamsDto<Organization>,
	) {
		return await this.roleService.getMyPeopleOperationOrganizations(
			user,
			query,
		);
	}

	@Get("children")
	@ApiPaginationQuery()
	async getParentChildren(
		@QueryParams() query: QueryParamsDto<Employee>,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.roleService.getChildren(null);
	}

	@Get("children/:id")
	@ApiPaginationQuery()
	async getChildren(
		@Param() idParams: IdParamDto,
		@QueryParams() query: QueryParamsDto<Employee>,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.roleService.getChildren(idParams.id);
	}
}
