import { EDmsPermissionKey } from "@/so/utils/enums/dms/dms.permission.enum";
import { ERoleKey } from "@/so/utils/enums/seed.enum";
import { TRolePermissionSeedInput } from "../../seed/seed-extractor";

export const seedDmsRolePermissionsWithKeys: TRolePermissionSeedInput<EDmsPermissionKey>[] =
	[
		{
			roleKey: ERoleKey.SUPER_ADMIN,
			permissionKeys: [
				EDmsPermissionKey.CREATE_RETENTION_POLICY,
				EDmsPermissionKey.UPDATE_RETENTION_POLICY,
				EDmsPermissionKey.DELETE_RETENTION_POLICY,
				EDmsPermissionKey.CREATE_ORGANIZATION_SIZE_LIMIT,
				EDmsPermissionKey.UPDATE_ORGANIZATION_SIZE_LIMIT,
				EDmsPermissionKey.DELETE_ORGANIZATION_SIZE_LIMIT,
				EDmsPermissionKey.CREATE_DOCUMENT_TEMPLATE,
				EDmsPermissionKey.UPDATE_DOCUMENT_TEMPLATE,
				EDmsPermissionKey.DELETE_DOCUMENT_TEMPLATE,
			],
		},
		{
			roleKey: ERoleKey.ORGANIZATION_ADMIN,
			permissionKeys: [
				EDmsPermissionKey.CREATE_ORGANIZATION_SIZE_LIMIT,
				EDmsPermissionKey.UPDATE_ORGANIZATION_SIZE_LIMIT,
				EDmsPermissionKey.DELETE_ORGANIZATION_SIZE_LIMIT,

				EDmsPermissionKey.CREATE_UNIT_SIZE_LIMIT,
				EDmsPermissionKey.UPDATE_UNIT_SIZE_LIMIT,
				EDmsPermissionKey.DELETE_UNIT_SIZE_LIMIT,

				EDmsPermissionKey.CREATE_POSITION_SIZE_LIMIT,
				EDmsPermissionKey.UPDATE_POSITION_SIZE_LIMIT,
				EDmsPermissionKey.DELETE_POSITION_SIZE_LIMIT,

				EDmsPermissionKey.CREATE_EMPLOYEE_POSITION_SIZE_LIMIT,
				EDmsPermissionKey.UPDATE_EMPLOYEE_POSITION_SIZE_LIMIT,
				EDmsPermissionKey.DELETE_EMPLOYEE_POSITION_SIZE_LIMIT,

				EDmsPermissionKey.CREATE_USER_SIZE_LIMIT,
				EDmsPermissionKey.UPDATE_USER_SIZE_LIMIT,
				EDmsPermissionKey.DELETE_USER_SIZE_LIMIT,

				EDmsPermissionKey.CAN_VIEW_DMS_REPORTS,
			],
		},
		{
			roleKey: ERoleKey.UNIT_ADMIN,
			permissionKeys: [
				EDmsPermissionKey.CREATE_DOCUMENT_TEMPLATE,
				EDmsPermissionKey.UPDATE_DOCUMENT_TEMPLATE,
				EDmsPermissionKey.DELETE_DOCUMENT_TEMPLATE,

				EDmsPermissionKey.CREATE_UNIT_SIZE_LIMIT,
				EDmsPermissionKey.UPDATE_UNIT_SIZE_LIMIT,
				EDmsPermissionKey.DELETE_UNIT_SIZE_LIMIT,

				EDmsPermissionKey.CREATE_POSITION_SIZE_LIMIT,
				EDmsPermissionKey.UPDATE_POSITION_SIZE_LIMIT,
				EDmsPermissionKey.DELETE_POSITION_SIZE_LIMIT,

				EDmsPermissionKey.CREATE_EMPLOYEE_POSITION_SIZE_LIMIT,
				EDmsPermissionKey.UPDATE_EMPLOYEE_POSITION_SIZE_LIMIT,
				EDmsPermissionKey.DELETE_EMPLOYEE_POSITION_SIZE_LIMIT,

				EDmsPermissionKey.CREATE_USER_SIZE_LIMIT,
				EDmsPermissionKey.UPDATE_USER_SIZE_LIMIT,
				EDmsPermissionKey.DELETE_USER_SIZE_LIMIT,
			],
		},
		{
			roleKey: ERoleKey.GUEST,
			permissionKeys: [],
		},
	];
