import { PositionType } from "@/so/entities/iam/organization-structure/position-type.entity";
import { Permission } from "@/so/entities/iam/user/permission.entity";
import { Role } from "@/so/entities/iam/user/role.entity";
import {
	ERoleKey,
	EPermissionKey,
	EPositionTypeKey,
} from "@/so/utils/enums/seed.enum";
import { Application } from "express";
import { seedApplications } from "./role.seed";

export type TRolePermissionSeedInput<T extends string> = {
	roleKey: ERoleKey;
	permissionKeys: T[];
};

export function mergeRolePermissions(
	rolePermissionsArray: Array<{ roleKey: string; permissionKeys: string[] }>,
): Array<{ roleKey: string; permissionKeys: string[] }> {
	const roleMap = new Map<string, Set<string>>();

	for (const item of rolePermissionsArray) {
		if (!roleMap.has(item.roleKey)) {
			roleMap.set(item.roleKey, new Set<string>());
		}

		for (const permission of item.permissionKeys) {
			if (permission?.trim()) {
				roleMap.get(item.roleKey).add(permission);
			}
		}
	}

	const result: Array<{ roleKey: string; permissionKeys: string[] }> = [];
	for (const [roleKey, permissionsSet] of roleMap.entries()) {
		result.push({
			roleKey,
			permissionKeys: Array.from(permissionsSet),
		});
	}

	return result;
}

export function resolveRolePermissions<T extends string>(
	seeds: TRolePermissionSeedInput<T>[],
	roles: Role[],
	permissions: Permission[],
) {
	const roleMap = new Map(roles.map((r) => [r.key, r.id]));
	const permissionMap = new Map(permissions.map((p) => [p.key, p.id]));

	const result: { roleId: string; permissionId: string }[] = [];

	for (const { roleKey, permissionKeys } of seeds) {
		const roleId = roleMap.get(roleKey);
		if (!roleId) throw new Error(`Missing role ID for key: ${roleKey}`);

		for (const permissionKey of permissionKeys) {
			const permissionId = permissionMap.get(permissionKey);
			if (!permissionId)
				throw new Error(`Missing permission ID for key: ${permissionKey}`);

			result.push({ roleId, permissionId });
		}
	}

	return result;
}

export type TPositionTypePermissionSeedInput<T extends string> = {
	positionTypeKey: EPositionTypeKey;
	permissionKeys: T[];
};

export function resolvePositionTypePermissions<T extends string>(
	seeds: TPositionTypePermissionSeedInput<T>[],
	positionTypes: Partial<PositionType>[],
	permissions: Permission[],
) {
	const positionTypeMap = new Map(positionTypes.map((r) => [r.key, r.id]));
	const permissionMap = new Map(permissions.map((p) => [p.key, p.id]));

	const result: { positionTypeId: string; permissionId: string }[] = [];

	for (const { positionTypeKey, permissionKeys } of seeds) {
		const positionTypeId = positionTypeMap.get(positionTypeKey);
		if (!positionTypeId)
			throw new Error(`Missing position type ID for key: ${positionTypeKey}`);

		for (const permissionKey of permissionKeys) {
			const permissionId = permissionMap.get(permissionKey);
			if (!permissionId)
				throw new Error(`Missing permission ID for key: ${permissionKey}`);

			result.push({ positionTypeId, permissionId });
		}
	}

	return result;
}

/**
 * Find the `id` of an item from the seed data by its `key`.
 *
 * @param items - The seed array (roles, permissions, etc.)
 * @param key - The `key` to look up
 * @returns The corresponding `id`
 */
export function findIdFromSeedByKey<T extends { key: string; id: string }>(
	items: any[],
	key: string,
): string {
	const match = items.find((item) => item.key === key);
	if (!match) {
		throw new Error(`Key "${key}" not found in seed data`);
	}
	return match.id;
}

export function resolvePermissions(seeds: Permission[]) {
	return seeds.map((seed) => ({
		...seed,
		applicationId: seed.applicationKey
			? findIdFromSeedByKey(seedApplications, seed.applicationKey)
			: null,
	}));
}
