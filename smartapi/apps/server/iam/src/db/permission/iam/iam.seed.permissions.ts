import { Permission } from "@/so/entities/iam/user/permission.entity";
import { EIamPermissionKey } from "@/so/utils/enums/iam/iam.permission.enum";
import { EApplicationKey } from "@/so/utils/enums/seed.enum";

// Permission seeds for Role CRUD operations
export const seedIamRolePermissions: Permission[] = [
	// Role - Create
	{
		id: "019b5993-0000-0000-0000-000000000001",
		key: EIamPermissionKey.CREATE_ROLE,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "ሚና መፍጠር",
			en: "Create Role",
		},
	},
	// Role - Update
	{
		id: "019b5993-0000-0000-0000-000000000002",
		key: EIamPermissionKey.UPDATE_ROLE,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "ሚና ማሻሻል",
			en: "Update Role",
		},
	},
	// Role - Delete
	{
		id: "019b5993-0000-0000-0000-000000000003",
		key: EIamPermissionKey.DELETE_ROLE,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "ሚና ማጥፋት",
			en: "Delete Role",
		},
	},

	// Permission - Update
	{
		id: "019b5993-0000-0000-0000-000000000006",
		key: EIamPermissionKey.UPDATE_PERMISSION,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "ፈቃድ ማሻሻል",
			en: "Update Permission",
		},
	},
	// Permission - Delete
	{
		id: "019b5993-0000-0000-0000-000000000007",
		key: EIamPermissionKey.DELETE_PERMISSION,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "ፈቃድ ማጥፋት",
			en: "Delete Permission",
		},
	},

	// RolePermission - Create
	{
		id: "019b5993-0000-0000-0000-000000000009",
		key: EIamPermissionKey.CREATE_ROLE_PERMISSION,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "የሚና-ፈቃድ መፍጠር",
			en: "Create Role-Permission",
		},
	},
	// RolePermission - Delete
	{
		id: "019b5993-0000-0000-0000-000000000010",
		key: EIamPermissionKey.DELETE_ROLE_PERMISSION,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "የሚና-ፈቃድ ማጥፋት",
			en: "Delete Role-Permission",
		},
	},
	// RolePermission - View
	{
		id: "019b5993-0000-0000-0000-000000000011",
		key: EIamPermissionKey.VIEW_ROLE_PERMISSION,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "የሚና-ፈቃድ መመልከት",
			en: "View Role-Permission",
		},
	},
	// UserRole - Create
	{
		id: "019b5993-0000-0000-0000-000000000012",
		key: EIamPermissionKey.CREATE_USER_ROLE,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "የተጠቃሚ-ሚና መፍጠር",
			en: "Create User-Role",
		},
	},
	// UserRole - Delete
	{
		id: "019b5993-0000-0000-0000-000000000013",
		key: EIamPermissionKey.DELETE_USER_ROLE,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "የተጠቃሚ-ሚና ማጥፋት",
			en: "Delete User-Role",
		},
	},
	// UserRole - View
	{
		id: "019b5993-0000-0000-0000-000000000014",
		key: EIamPermissionKey.VIEW_USER_ROLE,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "የተጠቃሚ-ሚና መመልከት",
			en: "View User-Role",
		},
	},

	// UserRole - Create
	{
		id: "019b5993-0000-0000-0000-000000000015",
		key: EIamPermissionKey.CREATE_POSITION_PERMISSION,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "የመደብ-ሚና መፍጠር",
			en: "Create Position-Permission",
		},
	},
	// UserRole - Delete
	{
		id: "019b5993-0000-0000-0000-000000000016",
		key: EIamPermissionKey.DELETE_POSITION_PERMISSION,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "የመደብ-ሚና ማጥፋት",
			en: "Delete Position-Permission",
		},
	},
	// UserRole - View
	{
		id: "019b5993-0000-0000-0000-000000000017",
		key: EIamPermissionKey.VIEW_POSITION_PERMISSION,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "የመደብ-ሚና መመልከት",
			en: "View Position-Permission",
		},
	},

	// Organization - Find All
	{
		id: "019b5993-0000-0000-0000-000000000018",
		key: EIamPermissionKey.FIND_ALL_ORGANIZATION,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "ሁሉንም ድርጅቶች መፈለግ",
			en: "Find All Organizations",
		},
	},
	// Organization - Update
	{
		id: "019b5993-0000-0000-0000-000000000019",
		key: EIamPermissionKey.UPDATE_ORGANIZATION,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "ድርጅት ማሻሻል",
			en: "Update Organization",
		},
	},
	// Organization - Delete
	{
		id: "019b5993-0000-0000-0000-000000000020",
		key: EIamPermissionKey.DELETE_ORGANIZATION,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "ድርጅት ማጥፋት",
			en: "Delete Organization",
		},
	},

	// Unit - Create
	{
		id: "019b5993-0000-0000-0000-000000000021",
		key: EIamPermissionKey.CREATE_UNIT,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "ክፍል መፍጠር",
			en: "Create Unit",
		},
	},
	// Unit - Update
	{
		id: "019b5993-0000-0000-0000-000000000022",
		key: EIamPermissionKey.UPDATE_UNIT,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "ክፍል ማሻሻል",
			en: "Update Unit",
		},
	},
	// Unit - Delete
	{
		id: "019b5993-0000-0000-0000-000000000023",
		key: EIamPermissionKey.DELETE_UNIT,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "ክፍል ማጥፋት",
			en: "Delete Unit",
		},
	},

	// Default Unit - Create
	{
		id: "019b5993-0000-0000-0000-000000000024",
		key: EIamPermissionKey.CREATE_DEFAULT_UNIT,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "የዩኒት አይነት መፍጠር",
			en: "Create Default Unit",
		},
	},
	// Default Unit - Update
	{
		id: "019b5993-0000-0000-0000-000000000025",
		key: EIamPermissionKey.UPDATE_DEFAULT_UNIT,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "የዩኒት አይነት ማሻሻል",
			en: "Update Default Unit",
		},
	},
	// Default Unit - Delete
	{
		id: "019b5993-0000-0000-0000-000000000026",
		key: EIamPermissionKey.DELETE_DEFAULT_UNIT,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "የዩኒት አይነት ማጥፋት",
			en: "Delete Default Unit",
		},
	},

	// Default Position - Create
	{
		id: "019b5993-0000-0000-0000-000000000027",
		key: EIamPermissionKey.CREATE_DEFAULT_POSITION,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "የስራ መደብ አይነት መፍጠር",
			en: "Create Default Position",
		},
	},
	// Default Position - Update
	{
		id: "019b5993-0000-0000-0000-000000000028",
		key: EIamPermissionKey.UPDATE_DEFAULT_POSITION,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "የስራ መደብ አይነት ማሻሻል",
			en: "Update Default Position",
		},
	},
	// Default Position - Delete
	{
		id: "019b5993-0000-0000-0000-000000000029",
		key: EIamPermissionKey.DELETE_DEFAULT_POSITION,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "የስራ መደብ አይነት ማጥፋት",
			en: "Delete Default Position",
		},
	},

	// Organization Type - Create
	{
		id: "019b5993-0000-0000-0000-000000000030",
		key: EIamPermissionKey.CREATE_ORGANIZATION_TYPE,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "የድርጅት አይነት መፍጠር",
			en: "Create Organization Type",
		},
	},
	// Organization Type - Update
	{
		id: "019b5993-0000-0000-0000-000000000031",
		key: EIamPermissionKey.UPDATE_ORGANIZATION_TYPE,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "የድርጅት አይነት ማሻሻል",
			en: "Update Organization Type",
		},
	},
	// Organization Type - Delete
	{
		id: "019b5993-0000-0000-0000-000000000032",
		key: EIamPermissionKey.DELETE_ORGANIZATION_TYPE,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "የድርጅት አይነት ማጥፋት",
			en: "Delete Organization Type",
		},
	},

	// Unit Configuration - Create
	{
		id: "019b5993-0000-0000-0000-000000000033",
		key: EIamPermissionKey.CREATE_UNIT_CONFIGURATION,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "የክፍል መደብ አይነት መፍጠር",
			en: "Create Unit Configuration",
		},
	},
	// Unit Configuration - Update
	{
		id: "019b5993-0000-0000-0000-000000000034",
		key: EIamPermissionKey.UPDATE_UNIT_CONFIGURATION,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "የክፍል መደብ አይነት ማሻሻል",
			en: "Update Unit Configuration",
		},
	},
	// Unit Configuration - Delete
	{
		id: "019b5993-0000-0000-0000-000000000035",
		key: EIamPermissionKey.DELETE_UNIT_CONFIGURATION,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "የክፍል መደብ አይነት ማጥፋት",
			en: "Delete Unit Configuration",
		},
	},

	// Site - Create
	{
		id: "019b5993-0000-0000-0000-000000000036",
		key: EIamPermissionKey.CREATE_SITE,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "ሳይት መፍጠር",
			en: "Create Site",
		},
	},
	// Site - Find All
	{
		id: "019b5993-0000-0000-0000-000000000037",
		key: EIamPermissionKey.FIND_ALL_SITE,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "ሁሉንም ሳይቶች መፈለግ",
			en: "Find All Sites",
		},
	},
	// Site - Update
	{
		id: "019b5993-0000-0000-0000-000000000038",
		key: EIamPermissionKey.UPDATE_SITE,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "ሳይት ማሻሻል",
			en: "Update Site",
		},
	},
	// Site - Delete
	{
		id: "019b5993-0000-0000-0000-000000000039",
		key: EIamPermissionKey.DELETE_SITE,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "ሳይት ማጥፋት",
			en: "Delete Site",
		},
	},

	// System Configuration - Create
	{
		id: "019b5993-0000-0000-0000-000000000040",
		key: EIamPermissionKey.CREATE_SYSTEM_CONFIGURATION,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "የስርዓት ቅንብር መፍጠር",
			en: "Create System Configuration",
		},
	},
	// System Configuration - Update
	{
		id: "019b5993-0000-0000-0000-000000000041",
		key: EIamPermissionKey.UPDATE_SYSTEM_CONFIGURATION,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "የስርዓት ቅንብር ማሻሻል",
			en: "Update System Configuration",
		},
	},
	// System Configuration - Delete
	{
		id: "019b5993-0000-0000-0000-000000000042",
		key: EIamPermissionKey.DELETE_SYSTEM_CONFIGURATION,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "የስርዓት ቅንብር ማጥፋት",
			en: "Delete System Configuration",
		},
	},
	{
		id: "019b5993-0000-0000-0000-000000000043",
		key: EIamPermissionKey.CAN_APPROVE_POSITION,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "የቦታ ዝውውር ማፅደቅ",
			en: "Can Approve Position",
		},
	},

	// --- Backported from @tria-plc/iamapi-common -------------------------------
	// Numbered in the `-0002-` block, not `-0000-`. That package assigned these
	// six keys `-0000-...033` through `...038`, which this seed had already spent
	// on the unit-configuration and site permissions above. Keys match across
	// both products because grants are keyed on them; ids are per-database and
	// nothing joins them across products, so they are free to differ.
	{
		id: "019b5993-0002-0000-0000-000000000001",
		key: EIamPermissionKey.CREATE_LOCATION_TYPE,
		applicationKey: EApplicationKey.IAM,
		name: { am: "የቦታ አይነት መፍጠር", en: "Create Location Type" },
	},
	{
		id: "019b5993-0002-0000-0000-000000000002",
		key: EIamPermissionKey.UPDATE_LOCATION_TYPE,
		applicationKey: EApplicationKey.IAM,
		name: { am: "የቦታ አይነት ማሻሻል", en: "Update Location Type" },
	},
	{
		id: "019b5993-0002-0000-0000-000000000003",
		key: EIamPermissionKey.DELETE_LOCATION_TYPE,
		applicationKey: EApplicationKey.IAM,
		name: { am: "የቦታ አይነት ማጥፋት", en: "Delete Location Type" },
	},
	{
		id: "019b5993-0002-0000-0000-000000000004",
		key: EIamPermissionKey.CREATE_LOCATION,
		applicationKey: EApplicationKey.IAM,
		name: { am: "ቦታ መፍጠር", en: "Create Location" },
	},
	{
		id: "019b5993-0002-0000-0000-000000000005",
		key: EIamPermissionKey.UPDATE_LOCATION,
		applicationKey: EApplicationKey.IAM,
		name: { am: "ቦታ ማሻሻል", en: "Update Location" },
	},
	{
		id: "019b5993-0002-0000-0000-000000000006",
		key: EIamPermissionKey.DELETE_LOCATION,
		applicationKey: EApplicationKey.IAM,
		name: { am: "ቦታ ማጥፋት", en: "Delete Location" },
	},
	{
		id: "1bbe55c1-1fc1-4b92-b01f-0645e7b7fcab",
		key: EIamPermissionKey.CREATE_SUPER_UNIT_CONFIGURATION,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "የከፍተኛ ክፍል ውቅር መፍጠር",
			en: "Create Super Unit Configuration",
		},
	},
	{
		id: "21aef41c-ee41-474b-8009-bfe413b2ea60",
		key: EIamPermissionKey.UPDATE_SUPER_UNIT_CONFIGURATION,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "የከፍተኛ ክፍል ውቅር ማሻሻል",
			en: "Update Super Unit Configuration",
		},
	},
	{
		id: "0f35dab5-3d35-4b6a-802e-79ff1fe2a7f3",
		key: EIamPermissionKey.DELETE_SUPER_UNIT_CONFIGURATION,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "የከፍተኛ ክፍል ውቅር ማጥፋት",
			en: "Delete Super Unit Configuration",
		},
	},
	{
		id: "feb55f76-9887-4927-9c0a-fc959fd191d5",
		key: EIamPermissionKey.CREATE_SYSTEM_SETTING,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "የስርዓት ማስተካከያ መፍጠር",
			en: "Create System Setting",
		},
	},
	{
		id: "60126743-e900-4896-a4ef-00a4819813e7",
		key: EIamPermissionKey.UPDATE_SYSTEM_SETTING,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "የስርዓት ማስተካከያ ማሻሻል",
			en: "Update System Setting",
		},
	},
	{
		id: "2618fe2c-322f-4ef4-b359-5b2b72df7d1c",
		key: EIamPermissionKey.DELETE_SYSTEM_SETTING,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "የስርዓት ማስተካከያ ማጥፋት",
			en: "Delete System Setting",
		},
	},
];
