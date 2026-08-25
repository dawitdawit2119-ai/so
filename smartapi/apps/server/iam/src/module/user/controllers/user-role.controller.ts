import { TRelationCrudController } from "@/so/utils/crud/controllers/relation-crud.controller";
import { Body, Controller, Post, UseGuards } from "@nestjs/common";
import type { UserRole } from "@/so/entities/iam/user/user-role.entity";
import type { Role } from "@/so/entities/iam/user/role.entity";
import { ApiTags } from "@nestjs/swagger";
import { UserRoleService } from "../services/user-role.service";
import type { User } from "@/so/entities/iam/user/user.entity";
import { AssignOrgAdminDto, AssignUnitAdminDto } from "../dtos/user.dto";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { EPermissionKey } from "@/so/utils/enums/seed.enum";
import { EIamPermissionKey } from "@/so/utils/enums/iam/iam.permission.enum";

@Controller({ path: "user-roles", version: "1" })
@ApiTags("User Roles")
export class UserRoleController extends TRelationCrudController<
	UserRole,
	User,
	Role
>({
	createPermission: [EIamPermissionKey.CREATE_USER_ROLE],
	deletePermission: [EIamPermissionKey.DELETE_USER_ROLE],
}) {
	constructor(private readonly rolePermissionService: UserRoleService) {
		super(rolePermissionService);
	}

	@Post("assign-org-admin-role")
	@UseGuards(PermissionGuard([EPermissionKey.MANAGE_ORGANIZATION_ADMIN]))
	async assignOrgAdminRole(
		@Body() itemData: AssignOrgAdminDto,
	): Promise<UserRole> {
		return this.rolePermissionService.assignOrgAdminRole(
			itemData.organizationId,
			itemData.userId,
		);
	}

	@Post("assign-unit-admin-role")
	@UseGuards(PermissionGuard([EPermissionKey.MANAGE_UNIT_ADMIN]))
	async assignUnitAdminRole(
		@Body() itemData: AssignUnitAdminDto,
	): Promise<UserRole> {
		return this.rolePermissionService.assignUnitAdminRole(
			itemData.unitId,
			itemData.userId,
		);
	}

	@Post("assign-org-people-operation-role")
	@UseGuards(PermissionGuard([EPermissionKey.MANAGE_ORGANIZATION_ADMIN]))
	async assignOrgPeopleOperationRole(
		@Body() itemData: AssignOrgAdminDto,
	): Promise<void> {
		return this.rolePermissionService.assignOrgPeopleOperationRole(
			itemData.organizationId,
			itemData.userId,
		);
	}

	@Post("assign-unit-people-operation-role")
	@UseGuards(PermissionGuard([EPermissionKey.MANAGE_UNIT_ADMIN]))
	async assignUnitPeopleOperationRole(
		@Body() itemData: AssignUnitAdminDto,
	): Promise<void> {
		return this.rolePermissionService.assignUnitPeopleOperationRole(
			itemData.unitId,
			itemData.userId,
		);
	}

	@Post("remove-org-admin-role")
	@UseGuards(PermissionGuard([EPermissionKey.MANAGE_ORGANIZATION_ADMIN]))
	async removeOrgAdminRole(@Body() itemData: AssignOrgAdminDto): Promise<any> {
		return await this.rolePermissionService.removeOrgAdminRole(
			itemData.organizationId,
			itemData.userId,
		);
	}

	@Post("remove-unit-admin-role")
	@UseGuards(PermissionGuard([EPermissionKey.MANAGE_UNIT_ADMIN]))
	async removeUnitAdminRole(@Body() itemData: AssignUnitAdminDto) {
		return await this.rolePermissionService.removeUnitAdminRole(
			itemData.unitId,
			itemData.userId,
		);
	}

	@Post("remove-org-people-operation-role")
	@UseGuards(PermissionGuard([EPermissionKey.MANAGE_ORGANIZATION_ADMIN]))
	async removeOrgPeopleOperationRole(
		@Body() itemData: AssignOrgAdminDto,
	): Promise<void> {
		return this.rolePermissionService.removeOrgPeopleOperationRole(
			itemData.organizationId,
			itemData.userId,
		);
	}

	@Post("remove-unit-people-operation-role")
	@UseGuards(PermissionGuard([EPermissionKey.MANAGE_UNIT_ADMIN]))
	async removeUnitPeopleOperationRole(
		@Body() itemData: AssignUnitAdminDto,
	): Promise<void> {
		return this.rolePermissionService.removeUnitPeopleOperationRole(
			itemData.unitId,
			itemData.userId,
		);
	}
}
