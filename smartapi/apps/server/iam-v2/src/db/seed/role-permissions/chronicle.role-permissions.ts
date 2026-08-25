import type { RolePermissionSeedInput } from "@tria-plc/iamapi-common";

export const chronicleRolePermissions: RolePermissionSeedInput[] = [
	{
		roleKey: "super_admin",
		permissionKeys: [
			"can:create:file_type",
			"can:update:file_type",
			"can:delete:file_type",
			"can:create:mime_type",
			"can:update:mime_type",
			"can:delete:mime_type",
		],
	},
	{ roleKey: "organization_admin", permissionKeys: [] },
	{ roleKey: "unit_admin", permissionKeys: [] },
	{ roleKey: "guest", permissionKeys: [] },
];
