import { EBotPermissionKey } from "@/so/utils/enums/bot/bot.permission.enum";
import { ERoleKey } from "@/so/utils/enums/seed.enum";
import { TRolePermissionSeedInput } from "../../seed/seed-extractor";

export const seedBotRolePermissionsWithKeys: TRolePermissionSeedInput<EBotPermissionKey>[] =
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
