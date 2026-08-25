import { EIamPermissionKey } from "@/so/utils/enums/iam/iam.permission.enum";
import { EPermissionKey, ERoleKey } from "@/so/utils/enums/seed.enum";
import { TRolePermissionSeedInput } from "../../seed/seed-extractor";

export const seedIamRolePermissionsWithKeys: TRolePermissionSeedInput<
	EIamPermissionKey | EPermissionKey
>[] = [
	{
		roleKey: ERoleKey.SUPER_ADMIN,
		permissionKeys: [
			EIamPermissionKey.CREATE_ROLE,
			EIamPermissionKey.UPDATE_ROLE,
			EIamPermissionKey.DELETE_ROLE,

			EIamPermissionKey.UPDATE_PERMISSION,
			EIamPermissionKey.DELETE_PERMISSION,

			EIamPermissionKey.CREATE_ROLE_PERMISSION,
			EIamPermissionKey.DELETE_ROLE_PERMISSION,
			EIamPermissionKey.VIEW_ROLE_PERMISSION,

			EIamPermissionKey.CREATE_USER_ROLE,
			EIamPermissionKey.DELETE_USER_ROLE,
			EIamPermissionKey.VIEW_USER_ROLE,

			EIamPermissionKey.CREATE_POSITION_PERMISSION,
			EIamPermissionKey.DELETE_POSITION_PERMISSION,
			EIamPermissionKey.VIEW_POSITION_PERMISSION,

			EIamPermissionKey.FIND_ALL_ORGANIZATION,
			EIamPermissionKey.UPDATE_ORGANIZATION,
			EIamPermissionKey.DELETE_ORGANIZATION,
			EIamPermissionKey.CREATE_UNIT,
			EIamPermissionKey.UPDATE_UNIT,
			EIamPermissionKey.DELETE_UNIT,

			EIamPermissionKey.CREATE_DEFAULT_UNIT,
			EIamPermissionKey.UPDATE_DEFAULT_UNIT,
			EIamPermissionKey.DELETE_DEFAULT_UNIT,

			EIamPermissionKey.CREATE_DEFAULT_POSITION,
			EIamPermissionKey.UPDATE_DEFAULT_POSITION,
			EIamPermissionKey.DELETE_DEFAULT_POSITION,

			EIamPermissionKey.CREATE_ORGANIZATION_TYPE,
			EIamPermissionKey.UPDATE_ORGANIZATION_TYPE,
			EIamPermissionKey.DELETE_ORGANIZATION_TYPE,

			EIamPermissionKey.CREATE_SYSTEM_CONFIGURATION,
			EIamPermissionKey.UPDATE_SYSTEM_CONFIGURATION,
			EIamPermissionKey.DELETE_SYSTEM_CONFIGURATION,

			EIamPermissionKey.CREATE_SUPER_UNIT_CONFIGURATION,
			EIamPermissionKey.UPDATE_SUPER_UNIT_CONFIGURATION,
			EIamPermissionKey.DELETE_SUPER_UNIT_CONFIGURATION,

			EIamPermissionKey.CREATE_LOCATION_TYPE,
			EIamPermissionKey.UPDATE_LOCATION_TYPE,
			EIamPermissionKey.DELETE_LOCATION_TYPE,

			EIamPermissionKey.CREATE_LOCATION,
			EIamPermissionKey.UPDATE_LOCATION,
			EIamPermissionKey.DELETE_LOCATION,
		],
	},
	{
		roleKey: ERoleKey.ORGANIZATION_ADMIN,
		permissionKeys: [
			EIamPermissionKey.CREATE_POSITION_PERMISSION,
			EIamPermissionKey.DELETE_POSITION_PERMISSION,
			EIamPermissionKey.VIEW_POSITION_PERMISSION,
			EIamPermissionKey.CREATE_UNIT,
			EIamPermissionKey.UPDATE_UNIT,
			EIamPermissionKey.DELETE_UNIT,
			EIamPermissionKey.CREATE_UNIT_CONFIGURATION,
			EIamPermissionKey.UPDATE_UNIT_CONFIGURATION,
			EIamPermissionKey.DELETE_UNIT_CONFIGURATION,
		],
	},
	{
		roleKey: ERoleKey.UNIT_ADMIN,
		permissionKeys: [
			EIamPermissionKey.CREATE_POSITION_PERMISSION,
			EIamPermissionKey.DELETE_POSITION_PERMISSION,
			EIamPermissionKey.VIEW_POSITION_PERMISSION,
		],
	},
	{
		roleKey: ERoleKey.GUEST,
		permissionKeys: [],
	},
	{
		roleKey: ERoleKey.PEOPLE_OPERATION,
		permissionKeys: [
			EPermissionKey.CREATE_EMPLOYEE,
			EPermissionKey.DEACTIVATE_EMPLOYEE,
			EPermissionKey.CAN_UPLOAD_USER_CSV,
		],
	},
];
