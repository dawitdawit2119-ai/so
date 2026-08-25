import { TRelationCrudRepository } from "@/so/utils/crud/repositories/relation-crud.repository";
import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Role } from "@/so/entities/iam/user/role.entity";
import { UserRole } from "@/so/entities/iam/user/user-role.entity";
import { User } from "@/so/entities/iam/user/user.entity";
import type { Repository } from "typeorm";
import { ERoleKey } from "@/so/utils/enums/seed.enum";
import { seedRoles } from "src/db/seed/role.seed";
import { findIdFromSeedByKey } from "src/db/seed/seed-extractor";

@Injectable()
export class UserRoleRepository extends TRelationCrudRepository<
	UserRole,
	User,
	Role
> {
	constructor(
		@InjectRepository(UserRole)
		private readonly userRoleRepo: Repository<UserRole>,
		@InjectRepository(Role) private readonly roleRepo: Repository<Role>,
		@InjectRepository(User)
		private readonly userRepo: Repository<User>,
	) {
		super(
			userRoleRepo,
			userRepo,
			roleRepo,
			"rolePermissions",
			"roleId",
			"permissionId",
		);
	}
	async assignOrgAdminRole(
		organizationId: string,
		userId: string,
	): Promise<void> {
		return await this.assignRole({
			userId,
			roleKey: ERoleKey.ORGANIZATION_ADMIN,
			relationCheck: { organizationId },
			relationData: { organizationId },
		});
	}

	async assignUnitAdminRole(unitId: string, userId: string): Promise<void> {
		return await this.assignRole({
			userId,
			roleKey: ERoleKey.UNIT_ADMIN,
			relationCheck: { unitId },
			relationData: { unitId },
		});
	}

	async assignOrgPeopleOperationRole(
		organizationId: string,
		userId: string,
	): Promise<void> {
		return await this.assignRole({
			userId,
			roleKey: ERoleKey.PEOPLE_OPERATION,
			relationCheck: { organizationId },
			relationData: { organizationId },
		});
	}

	async assignUnitPeopleOperationRole(
		unitId: string,
		userId: string,
	): Promise<void> {
		return await this.assignRole({
			userId,
			roleKey: ERoleKey.PEOPLE_OPERATION,
			relationCheck: { unitId },
			relationData: { unitId },
		});
	}

	async removeOrgAdminRole(
		organizationId: string,
		userId: string,
	): Promise<void> {
		return await this.removeRole({
			userId,
			roleKey: ERoleKey.ORGANIZATION_ADMIN,
			conditions: { organizationId },
		});
	}

	async removeUnitAdminRole(unitId: string, userId: string): Promise<void> {
		return await this.removeRole({
			userId,
			roleKey: ERoleKey.UNIT_ADMIN,
			conditions: { unitId },
		});
	}

	async removeOrgPeopleOperationRole(
		organizationId: string,
		userId: string,
	): Promise<void> {
		return await this.removeRole({
			userId,
			roleKey: ERoleKey.PEOPLE_OPERATION,
			conditions: { organizationId },
		});
	}

	async removeUnitPeopleOperationRole(
		unitId: string,
		userId: string,
	): Promise<void> {
		return await this.removeRole({
			userId,
			roleKey: ERoleKey.PEOPLE_OPERATION,
			conditions: { unitId },
		});
	}

	private async assignRole(params: {
		userId: string;
		roleKey: string;
		relationCheck: Record<string, any>;
		relationData: Record<string, any>;
	}): Promise<void> {
		const { userId, roleKey, relationCheck, relationData } = params;

		const user = await this.userRepo.findOne({
			where: {
				id: userId,
				// employee: relationCheck,
			},
		});

		if (!user) {
			throw new BadRequestException("user_not_found");
		}

		const roleId = findIdFromSeedByKey(seedRoles, roleKey);

		const existingRole = await this.userRoleRepo.exists({
			where: {
				userId,
				...relationCheck,
				roleId,
			},
		});

		if (existingRole) {
			throw new BadRequestException("user_already_has_role");
		}

		const userRole = this.userRoleRepo.create({
			roleId,
			userId,
			...relationData,
		});

		await this.userRoleRepo.insert(userRole);
	}

	private async removeRole(params: {
		userId: string;
		roleKey: string;
		conditions: Record<string, any>;
	}): Promise<void> {
		const { userId, roleKey, conditions } = params;
		const roleId = findIdFromSeedByKey(seedRoles, roleKey);

		const result = await this.userRoleRepo.delete({
			userId,
			roleId,
			...conditions,
		});

		if (result.affected === 0) {
			throw new BadRequestException("user_role_not_found");
		}
	}
}
