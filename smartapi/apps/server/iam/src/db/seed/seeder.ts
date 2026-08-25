import { typeormConfig } from "@/so/modules/typeorm/typeorm.config";
import { Injectable } from "@nestjs/common";
import { DataSource, In, IsNull, Repository } from "typeorm";
import { runSeeder, Seeder, SeederConstructor } from "typeorm-extension";
import {
	seedApplications,
	seedPermissions,
	seedPositionTypeConfigurations,
	seedPositionTypePermissionsWithKeys,
	seedPositionTypes,
	seedRolePermissionsWithKeys,
	seedRoles,
} from "./role.seed";
import {
	SuperAdminKey,
	superAdminOrganization,
	superAdminOrgUnit,
} from "./admin.seed";
import { seedOrgTypes } from "./org-type.seed";
import { hashPassword } from "@/so/utils/argon";
import { PositionType } from "@/so/entities/iam/organization-structure/position-type.entity";
import {
	findIdFromSeedByKey,
	resolvePermissions,
	mergeRolePermissions,
	resolvePositionTypePermissions,
	resolveRolePermissions,
} from "./seed-extractor";
import { Organization } from "@/so/entities/iam/organization-structure/organization.entity";
import { OrganizationType } from "@/so/entities/iam/organization-structure/organization-type.entity";
import { Permission } from "@/so/entities/iam/user/permission.entity";
import { RolePermission } from "@/so/entities/iam/user/role-permission.entity";
import { Role } from "@/so/entities/iam/user/role.entity";
import { UserRole } from "@/so/entities/iam/user/user-role.entity";
import { ERoleKey } from "@/so/utils/enums/seed.enum";
import { PositionTypePermission } from "@/so/entities/iam/organization-structure/position-type-permission.entity";
import { generateSubCityOrganizations } from "./sub-cities.seed";
import { Unit } from "@/so/entities/iam/organization-structure/unit.entity";
import { Application } from "@/so/entities/iam/user/application.entity";
import { seedIamRolePermissionsWithKeys } from "../permission/iam/iam.seed.role.permission";
import { seedDmsRolePermissionsWithKeys } from "../permission/dms/dms.seed.role.permissions";
import { safeRemove, safeSave } from "@/so/modules/mezgeb";
import { DefaultUnit } from "@/so/entities/iam/organization-structure/default-unit.entity";
import { PositionTypeConfiguration } from "@/so/entities/iam/organization-structure/position-type-configuration.entity";

@Injectable()
export class DataSeeder implements Seeder {
	public async run(dataSource: DataSource): Promise<any> {
		await dataSource.initialize();

		const normalizedSeedData = [
			...seedRolePermissionsWithKeys.map((item) => ({
				roleKey: item.roleKey,
				permissionKeys: item.permissionKeys.map((key) => String(key)),
			})),
			...seedIamRolePermissionsWithKeys.map((item) => ({
				roleKey: item.roleKey,
				permissionKeys: item.permissionKeys.map((key) => String(key)),
			})),
			...seedDmsRolePermissionsWithKeys.map((item) => ({
				roleKey: item.roleKey,
				permissionKeys: item.permissionKeys.map((key) => String(key)),
			})),
		];

		const seedRolePermissions = resolveRolePermissions(
			mergeRolePermissions(normalizedSeedData) as any,
			seedRoles,
			seedPermissions,
		);

		const seedPositionTypePermissions = resolvePositionTypePermissions(
			seedPositionTypePermissionsWithKeys,
			seedPositionTypes,
			seedPermissions,
		);

		await dataSource.transaction(async (transactionalEntityManager) => {
			await transactionalEntityManager.getRepository(Role).upsert(seedRoles, {
				conflictPaths: {
					key: true,
				},
			});
			await transactionalEntityManager
				.getRepository(Application)
				.upsert(seedApplications, {
					conflictPaths: {
						key: true,
					},
				});

			await transactionalEntityManager
				.getRepository(Permission)
				.upsert(resolvePermissions(seedPermissions), {
					conflictPaths: {
						key: true,
					},
				});
			await transactionalEntityManager
				.getRepository(RolePermission)
				.upsert(seedRolePermissions, {
					conflictPaths: {
						roleId: true,
						permissionId: true,
					},
				});

			const createdPositionTypes = transactionalEntityManager
				.getRepository(PositionType)
				.create(seedPositionTypes);

			await transactionalEntityManager
				.getRepository(PositionType)
				.upsert(createdPositionTypes, {
					conflictPaths: {
						key: true,
					},
				});

			const positionTypeIds = seedPositionTypes.map((type) => type.id);

			await safeRemove(
				transactionalEntityManager.getRepository(PositionTypeConfiguration),
				{
					positionTypeId: In(positionTypeIds),
					organizationId: IsNull(),
				},
			);

			const createdPositionTypeConfigurations = transactionalEntityManager
				.getRepository(PositionTypeConfiguration)
				.create(seedPositionTypeConfigurations);

			await transactionalEntityManager
				.getRepository(PositionTypeConfiguration)
				.save(createdPositionTypeConfigurations);

			await Promise.all([
				safeRemove(
					transactionalEntityManager.getRepository(PositionTypePermission),
					{
						positionTypeId: In(positionTypeIds),
					},
				),
				safeSave(
					transactionalEntityManager.getRepository(PositionType),
					{
						id: In(positionTypeIds),
					},
					{
						unitId: null,
					},
				),
			]);

			await transactionalEntityManager
				.getRepository(PositionTypePermission)
				.upsert(seedPositionTypePermissions, {
					conflictPaths: {
						positionTypeId: true,
						permissionId: true,
					},
				});

			const [superAdmin, superAdminUnitExists, subCitySeededExists] =
				await Promise.all([
					transactionalEntityManager.getRepository(Organization).findOneBy({
						isSuperAdmin: true,
					}),
					transactionalEntityManager.getRepository(Unit).existsBy({
						organization: {
							isSuperAdmin: true,
						},
					}),
					transactionalEntityManager.getRepository(Organization).existsBy({
						key: "yeka_sub_city",
					}),
				]);

			await safeSave(
				transactionalEntityManager.getRepository(Organization),
				{
					key: "TRIA_TRADING_PLC1_001",
				},
				{
					isSuperAdmin: true,
					key: SuperAdminKey,
				},
			);

			await this.seedOrganizaitonTypes(transactionalEntityManager);

			if (!subCitySeededExists) {
				await this.seedSubcities(transactionalEntityManager);
			}

			if (!superAdmin) {
				await this.seedSuperAdmin(transactionalEntityManager);
			}

			if (!superAdminUnitExists && superAdmin) {
				await transactionalEntityManager
					.getRepository(Unit)
					.insert({ ...superAdminOrgUnit, organizationId: superAdmin.id });
			}
		});

		dataSource.destroy();
	}

	private async seedOrganizaitonTypes(transactionalEntityManager) {
		const createdOrgTypes = transactionalEntityManager
			.getRepository(OrganizationType)
			.create(seedOrgTypes);

		await transactionalEntityManager
			.getRepository(OrganizationType)
			.upsert(createdOrgTypes, {
				conflictPaths: {
					key: true,
				},
			});

		const persistedOrgTypes = createdOrgTypes;

		const orgTypeIdByKey = new Map(
			persistedOrgTypes.map((orgType) => [orgType.key, orgType.id]),
		);

		const defaultUnitsToSeed = seedOrgTypes.flatMap((ot) =>
			(ot.defaultUnits ?? []).map((unit) => ({
				...unit,
				organizationTypeId: orgTypeIdByKey.get(ot.key),
			})),
		);

		const createdDefaultUnits = transactionalEntityManager
			.getRepository(DefaultUnit)
			.create(defaultUnitsToSeed);

		await transactionalEntityManager
			.getRepository(DefaultUnit)
			.upsert(createdDefaultUnits, {
				conflictPaths: {
					key: true,
					organizationTypeId: true,
				},
			});
	}

	private async seedSuperAdmin(transactionalEntityManager) {
		superAdminOrganization.employees[0].user.userCredentials[0].password =
			await hashPassword(
				superAdminOrganization.employees[0].user.userCredentials[0].password,
			);
		const org = await transactionalEntityManager
			.getRepository(Organization)
			.save(superAdminOrganization);

		await transactionalEntityManager.getRepository(UserRole).insert({
			organizationId: org.id,
			userId: org.employees[0].user.id,
			roleId: findIdFromSeedByKey(seedRoles, ERoleKey.SUPER_ADMIN),
		});
	}

	private async seedSubcities(transactionalEntityManager) {
		const subCityType = await transactionalEntityManager
			.getRepository(OrganizationType)
			.findOne({
				where: {
					key: "subcity",
				},
			});

		await transactionalEntityManager
			.getRepository(Organization)
			.upsert(generateSubCityOrganizations(subCityType.id), {
				conflictPaths: {
					key: true,
				},
			});
	}
}

const dataSource = new DataSource(typeormConfig);
const applicationSeederConstructor: SeederConstructor = DataSeeder;
(async () => {
	await runSeeder(dataSource, applicationSeederConstructor);
})();
