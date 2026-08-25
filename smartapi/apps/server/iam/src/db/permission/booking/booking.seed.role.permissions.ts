import { EBookingPermissionKey } from "@/so/utils/enums/booking/booking.permission.enum";
import { ERoleKey } from "@/so/utils/enums/seed.enum";
import { TRolePermissionSeedInput } from "../../seed/seed-extractor";

export const seedBookingRolePermissionsWithKeys: TRolePermissionSeedInput<EBookingPermissionKey>[] =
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
