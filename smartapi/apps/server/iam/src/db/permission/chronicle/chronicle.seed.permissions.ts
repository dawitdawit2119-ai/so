import { Permission } from "@/so/entities/iam/user/permission.entity";
import { EChroniclePermissionKey } from "@/so/utils/enums/chronicle/chronicle.permission.enum";
import { EApplicationKey } from "@/so/utils/enums/seed.enum";

export const seedChroniclePermissions: Permission[] = [
	// FileType - Create
	{
		id: "019b5993-0000-0000-0000-000000000101",
		key: EChroniclePermissionKey.CREATE_FILE_TYPE,
		applicationKey: EApplicationKey.CHRONICLE,
		name: {
			am: "የመዝገብ አይነት ጨምር (File Type)",
			en: "Create File TYpe (File Type)",
		},
	},
	// FileType - Update
	{
		id: "019b5993-0000-0000-0000-000000000102",
		key: EChroniclePermissionKey.UPDATE_FILE_TYPE,
		applicationKey: EApplicationKey.CHRONICLE,
		name: {
			am: "የመዝገብ አይነት ማሻሻል (File Type)",
			en: "Update File TYpe (File Type)",
		},
	},
	// FileType - Delete
	{
		id: "019b5993-0000-0000-0000-000000000103",
		key: EChroniclePermissionKey.DELETE_FILE_TYPE,
		applicationKey: EApplicationKey.CHRONICLE,
		name: {
			am: "የመዝገብ አይነት ማጥፋት (File Type)",
			en: "Delete File TYpe (File Type)",
		},
	},

	// MimeType - Create
	{
		id: "019b5993-0000-0000-0000-000000000104",
		key: EChroniclePermissionKey.CREATE_MIME_TYPE,
		applicationKey: EApplicationKey.CHRONICLE,
		name: {
			am: "የመዝገብ አይነት ጨምር (Mime Type)",
			en: "Create File TYpe (Mime Type)",
		},
	},
	// MimeType - Update
	{
		id: "019b5993-0000-0000-0000-000000000105",
		key: EChroniclePermissionKey.UPDATE_MIME_TYPE,
		applicationKey: EApplicationKey.CHRONICLE,
		name: {
			am: "የመዝገብ አይነት ማሻሻል (Mime Type)",
			en: "Update File TYpe (Mime Type)",
		},
	},
	// MimeType - Delete
	{
		id: "019b5993-0000-0000-0000-000000000106",
		key: EChroniclePermissionKey.DELETE_MIME_TYPE,
		applicationKey: EApplicationKey.CHRONICLE,
		name: {
			am: "የመዝገብ አይነት ማጥፋት (Mime Type)",
			en: "Delete File TYpe (Mime Type)",
		},
	},

	// Activity audit - View
	{
		id: "019b5993-0000-0000-0000-000000000107",
		key: EChroniclePermissionKey.VIEW_ACTIVITY_AUDIT,
		applicationKey: EApplicationKey.CHRONICLE,
		name: {
			am: "የእንቅስቃሴ ታሪክ ዕይታ",
			en: "View Activity Audit",
		},
	},
];
