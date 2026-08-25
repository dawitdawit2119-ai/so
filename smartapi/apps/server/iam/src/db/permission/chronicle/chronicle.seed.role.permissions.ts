import { EChroniclePermissionKey } from "@/so/utils/enums/chronicle/chronicle.permission.enum";
import { ERoleKey } from "@/so/utils/enums/seed.enum";
import { TRolePermissionSeedInput } from "../../seed/seed-extractor";

export const seedChronicleRolePermissionsWithKeys: TRolePermissionSeedInput<EChroniclePermissionKey>[] =
	[
		{
			roleKey: ERoleKey.SUPER_ADMIN,
			permissionKeys: [
				EChroniclePermissionKey.CREATE_FILE_TYPE,
				EChroniclePermissionKey.UPDATE_FILE_TYPE,
				EChroniclePermissionKey.DELETE_FILE_TYPE,

				EChroniclePermissionKey.CREATE_MIME_TYPE,
				EChroniclePermissionKey.UPDATE_MIME_TYPE,
				EChroniclePermissionKey.DELETE_MIME_TYPE,
			],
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
