import type { PermissionSeedInput } from "@tria-plc/iamapi-common";

export const chroniclePermissions: PermissionSeedInput[] = [
	{
		id: "019b5993-0000-0000-0000-000000000101",
		key: "can:create:file_type",
		applicationKey: "chronicle",
		name: {
			am: "የመዝገብ አይነት ጨምር (File Type)",
			en: "Create File TYpe (File Type)",
		},
	},
	{
		id: "019b5993-0000-0000-0000-000000000102",
		key: "can:update:file_type",
		applicationKey: "chronicle",
		name: {
			am: "የመዝገብ አይነት ማሻሻል (File Type)",
			en: "Update File TYpe (File Type)",
		},
	},
	{
		id: "019b5993-0000-0000-0000-000000000103",
		key: "can:delete:file_type",
		applicationKey: "chronicle",
		name: {
			am: "የመዝገብ አይነት ማጥፋት (File Type)",
			en: "Delete File TYpe (File Type)",
		},
	},
	{
		id: "019b5993-0000-0000-0000-000000000104",
		key: "can:create:mime_type",
		applicationKey: "chronicle",
		name: {
			am: "የመዝገብ አይነት ጨምር (Mime Type)",
			en: "Create File TYpe (Mime Type)",
		},
	},
	{
		id: "019b5993-0000-0000-0000-000000000105",
		key: "can:update:mime_type",
		applicationKey: "chronicle",
		name: {
			am: "የመዝገብ አይነት ማሻሻል (Mime Type)",
			en: "Update File TYpe (Mime Type)",
		},
	},
	{
		id: "019b5993-0000-0000-0000-000000000106",
		key: "can:delete:mime_type",
		applicationKey: "chronicle",
		name: {
			am: "የመዝገብ አይነት ማጥፋት (Mime Type)",
			en: "Delete File TYpe (Mime Type)",
		},
	},
];
