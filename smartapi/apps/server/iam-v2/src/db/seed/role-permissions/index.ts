import type { RolePermissionSeedInput } from "@tria-plc/iamapi-common";
import { baseRolePermissions } from "./base.role-permissions";
import { iamRolePermissions } from "./iam.role-permissions";
import { dmsRolePermissions } from "./dms.role-permissions";
import { recordRolePermissions } from "./record.role-permissions";
import { chronicleRolePermissions } from "./chronicle.role-permissions";

export {
	baseRolePermissions,
	iamRolePermissions,
	dmsRolePermissions,
	recordRolePermissions,
	chronicleRolePermissions,
};

/** Merged: same roleKey entries from different files are combined. */
export const allRolePermissions: RolePermissionSeedInput[] = mergeByRoleKey([
	...baseRolePermissions,
	...iamRolePermissions,
	...dmsRolePermissions,
	...recordRolePermissions,
	...chronicleRolePermissions,
]);

function mergeByRoleKey(
	inputs: RolePermissionSeedInput[],
): RolePermissionSeedInput[] {
	const map = new Map<string, Set<string>>();
	for (const { roleKey, permissionKeys } of inputs) {
		if (!map.has(roleKey)) map.set(roleKey, new Set());
		for (const k of permissionKeys) map.get(roleKey).add(k);
	}
	return Array.from(map.entries()).map(([roleKey, keys]) => ({
		roleKey,
		permissionKeys: Array.from(keys),
	}));
}
