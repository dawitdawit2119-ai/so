import type { RolePermissionSeedInput } from "@tria-plc/iamapi-common";

export const recordRolePermissions: RolePermissionSeedInput[] = [
	{
		roleKey: "super_admin",
		permissionKeys: [],
	},
	{
		roleKey: "organization_admin",
		permissionKeys: [],
	},
	{
		roleKey: "unit_admin",
		permissionKeys: [
			"can:view:resource_type",
			"can:create:resource_type",
			"can:update:resource_type",
			"can:delete:resource_type",
			"can:view:resource",
			"can:create:resource",
			"can:update:resource",
			"can:delete:resource",
			"can:view:template",
			"can:create:template",
			"can:update:template",
			"can:delete:template",
			"can:view:template_setting",
			"can:create:template_setting",
			"can:update:template_setting",
			"can:delete:template_setting",
		],
	},
	{
		roleKey: "guest",
		permissionKeys: [],
	},
];
