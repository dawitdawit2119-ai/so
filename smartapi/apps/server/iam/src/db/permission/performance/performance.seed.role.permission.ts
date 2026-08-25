import { EPerformancePermissionKey } from "@/so/utils/enums/performance/performance.permission.enum";
import { ERoleKey } from "@/so/utils/enums/seed.enum";
import { TRolePermissionSeedInput } from "../../seed/seed-extractor";

export const seedPerformanceRolePermissionsWithKeys: TRolePermissionSeedInput<EPerformancePermissionKey>[] =
	[
		{
			roleKey: ERoleKey.SUPER_ADMIN,
			permissionKeys: [],
		},
		{
			roleKey: ERoleKey.ORGANIZATION_ADMIN,
			permissionKeys: [],
		},
		{
			roleKey: ERoleKey.UNIT_ADMIN,
			permissionKeys: [],
		},
		{
			roleKey: ERoleKey.GUEST,
			permissionKeys: [],
		},
	];
