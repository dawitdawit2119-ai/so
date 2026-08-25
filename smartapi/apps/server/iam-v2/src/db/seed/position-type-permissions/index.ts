import type { PositionTypePermissionSeedInput } from "@tria-plc/iamapi-common";
import { basePositionTypePermissions } from "./base.position-type-permissions";
import { performancePositionTypePermissions } from "./performance.position-type-permissions";

export { basePositionTypePermissions, performancePositionTypePermissions };

/** Merged: same positionTypeKey entries from different files are combined. */
export const allPositionTypePermissions: PositionTypePermissionSeedInput[] =
	mergeByPositionTypeKey([
		...basePositionTypePermissions,
		...performancePositionTypePermissions,
	]);

function mergeByPositionTypeKey(
	inputs: PositionTypePermissionSeedInput[],
): PositionTypePermissionSeedInput[] {
	const map = new Map<string, Set<string>>();
	for (const { positionTypeKey, permissionKeys } of inputs) {
		if (!map.has(positionTypeKey)) map.set(positionTypeKey, new Set());
		for (const k of permissionKeys) map.get(positionTypeKey).add(k);
	}
	return Array.from(map.entries()).map(([positionTypeKey, keys]) => ({
		positionTypeKey,
		permissionKeys: Array.from(keys),
	}));
}
