import { TRelationCrudService } from "@/so/utils/crud/services/relation-crud.service";
import { Injectable } from "@nestjs/common";
import type { Role } from "@/so/entities/iam/user/role.entity";
import type { UserRole } from "@/so/entities/iam/user/user-role.entity";
import type { User } from "@/so/entities/iam/user/user.entity";
import { UserRoleRepository } from "../repositories/user-role.repository";

@Injectable()
export class UserRoleService extends TRelationCrudService<
	UserRole,
	User,
	Role
> {
	constructor(private readonly userRoleRepository: UserRoleRepository) {
		super(userRoleRepository);
	}

	async assignOrgAdminRole(
		organizationId: string,
		userId: string,
	): Promise<any> {
		return this.userRoleRepository.assignOrgAdminRole(organizationId, userId);
	}

	async assignUnitAdminRole(unitId: string, userId: string): Promise<any> {
		return this.userRoleRepository.assignUnitAdminRole(unitId, userId);
	}

	async assignOrgPeopleOperationRole(
		organizationId: string,
		userId: string,
	): Promise<any> {
		return this.userRoleRepository.assignOrgPeopleOperationRole(
			organizationId,
			userId,
		);
	}

	async assignUnitPeopleOperationRole(
		unitId: string,
		userId: string,
	): Promise<any> {
		return this.userRoleRepository.assignUnitPeopleOperationRole(
			unitId,
			userId,
		);
	}

	async removeOrgAdminRole(
		organizationId: string,
		userId: string,
	): Promise<any> {
		return await this.userRoleRepository.removeOrgAdminRole(
			organizationId,
			userId,
		);
	}

	async removeUnitAdminRole(unitId: string, userId: string) {
		return await this.userRoleRepository.removeUnitAdminRole(unitId, userId);
	}

	async removeOrgPeopleOperationRole(organizationId: string, userId: string) {
		return await this.userRoleRepository.removeOrgPeopleOperationRole(
			organizationId,
			userId,
		);
	}

	async removeUnitPeopleOperationRole(unitId: string, userId: string) {
		return await this.userRoleRepository.removeUnitPeopleOperationRole(
			unitId,
			userId,
		);
	}
}
