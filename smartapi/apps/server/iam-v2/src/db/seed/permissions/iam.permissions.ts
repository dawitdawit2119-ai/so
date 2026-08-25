import type { PermissionSeedInput } from "@tria-plc/iamapi-common";

export const iamPermissions: PermissionSeedInput[] = [
	// Role CRUD
	{
		id: "019b5993-0000-0000-0000-000000000001",
		key: "can:create:role",
		applicationKey: "iam",
		name: { am: "ሚና መፍጠር", en: "Create Role" },
	},
	{
		id: "019b5993-0000-0000-0000-000000000002",
		key: "can:update:role",
		applicationKey: "iam",
		name: { am: "ሚና ማሻሻል", en: "Update Role" },
	},
	{
		id: "019b5993-0000-0000-0000-000000000003",
		key: "can:delete:role",
		applicationKey: "iam",
		name: { am: "ሚና ማጥፋት", en: "Delete Role" },
	},
	// Permission
	{
		id: "019b5993-0000-0000-0000-000000000006",
		key: "can:update:permission",
		applicationKey: "iam",
		name: { am: "ፈቃድ ማሻሻል", en: "Update Permission" },
	},
	{
		id: "019b5993-0000-0000-0000-000000000007",
		key: "can:delete:permission",
		applicationKey: "iam",
		name: { am: "ፈቃድ ማጥፋት", en: "Delete Permission" },
	},
	// RolePermission
	{
		id: "019b5993-0000-0000-0000-000000000009",
		key: "can:create:role_permission",
		applicationKey: "iam",
		name: { am: "የሚና-ፈቃድ መፍጠር", en: "Create Role-Permission" },
	},
	{
		id: "019b5993-0000-0000-0000-000000000010",
		key: "can:delete:role_permission",
		applicationKey: "iam",
		name: { am: "የሚና-ፈቃድ ማጥፋት", en: "Delete Role-Permission" },
	},
	{
		id: "019b5993-0000-0000-0000-000000000011",
		key: "can:view:role_permission",
		applicationKey: "iam",
		name: { am: "የሚና-ፈቃድ መመልከት", en: "View Role-Permission" },
	},
	// UserRole
	{
		id: "019b5993-0000-0000-0000-000000000012",
		key: "can:create:user_role",
		applicationKey: "iam",
		name: { am: "የተጠቃሚ-ሚና መፍጠር", en: "Create User-Role" },
	},
	{
		id: "019b5993-0000-0000-0000-000000000013",
		key: "can:delete:user_role",
		applicationKey: "iam",
		name: { am: "የተጠቃሚ-ሚና ማጥፋት", en: "Delete User-Role" },
	},
	{
		id: "019b5993-0000-0000-0000-000000000014",
		key: "can:view:user_role",
		applicationKey: "iam",
		name: { am: "የተጠቃሚ-ሚና መመልከት", en: "View User-Role" },
	},
	// PositionPermission
	{
		id: "019b5993-0000-0000-0000-000000000015",
		key: "can:create:position_permission",
		applicationKey: "iam",
		name: { am: "የመደብ-ሚና መፍጠር", en: "Create Position-Permission" },
	},
	{
		id: "019b5993-0000-0000-0000-000000000016",
		key: "can:delete:position_permission",
		applicationKey: "iam",
		name: { am: "የመደብ-ሚና ማጥፋት", en: "Delete Position-Permission" },
	},
	{
		id: "019b5993-0000-0000-0000-000000000017",
		key: "can:view:position_permission",
		applicationKey: "iam",
		name: { am: "የመደብ-ሚና መመልከት", en: "View Position-Permission" },
	},
	// Organization
	{
		id: "019b5993-0000-0000-0000-000000000018",
		key: "can:find_all:organization",
		applicationKey: "iam",
		name: { am: "ሁሉንም ድርጅቶች መፈለግ", en: "Find All Organizations" },
	},
	{
		id: "019b5993-0000-0000-0000-000000000019",
		key: "can:update:organization",
		applicationKey: "iam",
		name: { am: "ድርጅት ማሻሻል", en: "Update Organization" },
	},
	{
		id: "019b5993-0000-0000-0000-000000000020",
		key: "can:delete:organization",
		applicationKey: "iam",
		name: { am: "ድርጅት ማጥፋት", en: "Delete Organization" },
	},
	// Unit
	{
		id: "019b5993-0000-0000-0000-000000000021",
		key: "can:create:unit",
		applicationKey: "iam",
		name: { am: "ክፍል መፍጠር", en: "Create Unit" },
	},
	{
		id: "019b5993-0000-0000-0000-000000000022",
		key: "can:update:unit",
		applicationKey: "iam",
		name: { am: "ክፍል ማሻሻል", en: "Update Unit" },
	},
	{
		id: "019b5993-0000-0000-0000-000000000023",
		key: "can:delete:unit",
		applicationKey: "iam",
		name: { am: "ክፍል ማጥፋት", en: "Delete Unit" },
	},
	// Default Unit
	{
		id: "019b5993-0000-0000-0000-000000000024",
		key: "can:create:default_unit",
		applicationKey: "iam",
		name: { am: "የዩኒት አይነት መፍጠር", en: "Create Default Unit" },
	},
	{
		id: "019b5993-0000-0000-0000-000000000025",
		key: "can:update:default_unit",
		applicationKey: "iam",
		name: { am: "የዩኒት አይነት ማሻሻል", en: "Update Default Unit" },
	},
	{
		id: "019b5993-0000-0000-0000-000000000026",
		key: "can:delete:default_unit",
		applicationKey: "iam",
		name: { am: "የዩኒት አይነት ማጥፋት", en: "Delete Default Unit" },
	},
	// Default Position
	{
		id: "019b5993-0000-0000-0000-000000000027",
		key: "can:create:default_position",
		applicationKey: "iam",
		name: { am: "የስራ መደብ አይነት መፍጠር", en: "Create Default Position" },
	},
	{
		id: "019b5993-0000-0000-0000-000000000028",
		key: "can:update:default_position",
		applicationKey: "iam",
		name: { am: "የስራ መደብ አይነት ማሻሻል", en: "Update Default Position" },
	},
	{
		id: "019b5993-0000-0000-0000-000000000029",
		key: "can:delete:default_position",
		applicationKey: "iam",
		name: { am: "የስራ መደብ አይነት ማጥፋት", en: "Delete Default Position" },
	},
	// Organization Type
	{
		id: "019b5993-0000-0000-0000-000000000030",
		key: "can:create:organization_type",
		applicationKey: "iam",
		name: { am: "የድርጅት አይነት መፍጠር", en: "Create Organization Type" },
	},
	{
		id: "019b5993-0000-0000-0000-000000000031",
		key: "can:update:organization_type",
		applicationKey: "iam",
		name: { am: "የድርጅት አይነት ማሻሻል", en: "Update Organization Type" },
	},
	{
		id: "019b5993-0000-0000-0000-000000000032",
		key: "can:delete:organization_type",
		applicationKey: "iam",
		name: { am: "የድርጅት አይነት ማጥፋት", en: "Delete Organization Type" },
	},
	// Unit Configuration
	{
		id: "019b5993-0000-0000-0000-000000000033",
		key: "can:create:unit_configuration",
		applicationKey: "iam",
		name: { am: "የክፍል መደብ አይነት መፍጠር", en: "Create Unit Configuration" },
	},
	{
		id: "019b5993-0000-0000-0000-000000000034",
		key: "can:update:unit_configuration",
		applicationKey: "iam",
		name: { am: "የክፍል መደብ አይነት ማሻሻል", en: "Update Unit Configuration" },
	},
	{
		id: "019b5993-0000-0000-0000-000000000035",
		key: "can:delete:unit_configuration",
		applicationKey: "iam",
		name: { am: "የክፍል መደብ አይነት ማጥፋት", en: "Delete Unit Configuration" },
	},
	// Site
	{
		id: "019b5993-0000-0000-0000-000000000036",
		key: "can:create:site",
		applicationKey: "iam",
		name: { am: "ሳይት መፍጠር", en: "Create Site" },
	},
	{
		id: "019b5993-0000-0000-0000-000000000037",
		key: "can:find_all:site",
		applicationKey: "iam",
		name: { am: "ሁሉንም ሳይቶች መፈለግ", en: "Find All Sites" },
	},
	{
		id: "019b5993-0000-0000-0000-000000000038",
		key: "can:update:site",
		applicationKey: "iam",
		name: { am: "ሳይት ማሻሻል", en: "Update Site" },
	},
	{
		id: "019b5993-0000-0000-0000-000000000039",
		key: "can:delete:site",
		applicationKey: "iam",
		name: { am: "ሳይት ማጥፋት", en: "Delete Site" },
	},
	// System Configuration
	{
		id: "019b5993-0000-0000-0000-000000000040",
		key: "can:create:system_configuration",
		applicationKey: "iam",
		name: { am: "የስርዓት ቅንብር መፍጠር", en: "Create System Configuration" },
	},
	{
		id: "019b5993-0000-0000-0000-000000000041",
		key: "can:update:system_configuration",
		applicationKey: "iam",
		name: { am: "የስርዓት ቅንብር ማሻሻል", en: "Update System Configuration" },
	},
	{
		id: "019b5993-0000-0000-0000-000000000042",
		key: "can:delete:system_configuration",
		applicationKey: "iam",
		name: { am: "የስርዓት ቅንብር ማጥፋት", en: "Delete System Configuration" },
	},
	{
		id: "019b5993-0000-0000-0000-000000000043",
		key: "can:approvePosition",
		applicationKey: "iam",
		name: { am: "የቦታ ዝውውር ማፅደቅ", en: "Can Approve Position" },
	},
	// Location Type & Location (backported from @tria-plc/iamapi-common)
	{
		id: "019b5993-0002-0000-0000-000000000001",
		key: "can:create:location_type",
		applicationKey: "iam",
		name: { am: "የቦታ አይነት መፍጠር", en: "Create Location Type" },
	},
	{
		id: "019b5993-0002-0000-0000-000000000002",
		key: "can:update:location_type",
		applicationKey: "iam",
		name: { am: "የቦታ አይነት ማሻሻል", en: "Update Location Type" },
	},
	{
		id: "019b5993-0002-0000-0000-000000000003",
		key: "can:delete:location_type",
		applicationKey: "iam",
		name: { am: "የቦታ አይነት ማጥፋት", en: "Delete Location Type" },
	},
	{
		id: "019b5993-0002-0000-0000-000000000004",
		key: "can:create:location",
		applicationKey: "iam",
		name: { am: "ቦታ መፍጠር", en: "Create Location" },
	},
	{
		id: "019b5993-0002-0000-0000-000000000005",
		key: "can:update:location",
		applicationKey: "iam",
		name: { am: "ቦታ ማሻሻል", en: "Update Location" },
	},
	{
		id: "019b5993-0002-0000-0000-000000000006",
		key: "can:delete:location",
		applicationKey: "iam",
		name: { am: "ቦታ ማጥፋት", en: "Delete Location" },
	},
];
