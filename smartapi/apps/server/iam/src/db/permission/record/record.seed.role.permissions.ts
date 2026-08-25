import { ERecordPermissionKey } from "@/so/utils/enums/record/record.permission.enum";
import { ERoleKey } from "@/so/utils/enums/seed.enum";
import { TRolePermissionSeedInput } from "../../seed/seed-extractor";
import { ETemplatePermissionKey } from "@/so/utils/enums/record/template.permission.enum";

export const seedRecordRolePermissionsWithKeys: TRolePermissionSeedInput<
	ERecordPermissionKey | ETemplatePermissionKey
>[] = [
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
		permissionKeys: [
			ETemplatePermissionKey.VIEW_RESOURCE_TYPE,
			ETemplatePermissionKey.CREATE_RESOURCE_TYPE,
			ETemplatePermissionKey.UPDATE_RESOURCE_TYPE,
			ETemplatePermissionKey.DELETE_RESOURCE_TYPE,
			ETemplatePermissionKey.VIEW_RESOURCE,
			ETemplatePermissionKey.CREATE_RESOURCE,
			ETemplatePermissionKey.UPDATE_RESOURCE,
			ETemplatePermissionKey.DELETE_RESOURCE,
			ETemplatePermissionKey.VIEW_TEMPLATE,
			ETemplatePermissionKey.CREATE_TEMPLATE,
			ETemplatePermissionKey.UPDATE_TEMPLATE,
			ETemplatePermissionKey.DELETE_TEMPLATE,
			ETemplatePermissionKey.VIEW_TEMPLATE_SETTING,
			ETemplatePermissionKey.CREATE_TEMPLATE_SETTING,
			ETemplatePermissionKey.UPDATE_TEMPLATE_SETTING,
			ETemplatePermissionKey.DELETE_TEMPLATE_SETTING,
		],
	},
	{
		roleKey: ERoleKey.GUEST,
		permissionKeys: [],
	},
];
