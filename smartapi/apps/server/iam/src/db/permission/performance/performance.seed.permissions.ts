import { Permission } from "@/so/entities/iam/user/permission.entity";
import { EPerformancePermissionKey } from "@/so/utils/enums/performance/performance.permission.enum";
import { EApplicationKey } from "@/so/utils/enums/seed.enum";

export const seedPerformancePermissions: Permission[] = [
	// Goals
	{
		id: "019b5990-d1a7-73c6-ad5b-43a992ce839a",
		key: EPerformancePermissionKey.CREATE_GOAL,
		applicationKey: EApplicationKey.PERFORMANCE,
		name: {
			am: "ግብ መፍጠር",
			en: "Create Goal",
		},
	},

	{
		id: "019b5990-e613-70ba-8ac4-e92c9dafbf45",
		key: EPerformancePermissionKey.UPDATE_GOAL,
		applicationKey: EApplicationKey.PERFORMANCE,
		name: {
			am: "ግብ ማሻሻል ይችላል",
			en: "Update Goal",
		},
	},

	{
		id: "019b5990-f6a2-70ee-9ee5-40169980249c",
		key: EPerformancePermissionKey.DELETE_GOAL,
		applicationKey: EApplicationKey.PERFORMANCE,
		name: {
			am: "ግብ ማጥፋት ይችላል",
			en: "Delete Goal",
		},
	},

	{
		id: "019b5991-094a-74dc-be2e-a55fdbef0b9f",
		key: EPerformancePermissionKey.VIEW_GOAL,
		applicationKey: EApplicationKey.PERFORMANCE,
		name: {
			am: "ግብ መመልከት",
			en: "View Goal",
		},
	},

	// Achievement
	{
		id: "019b5991-1b4f-704c-a1ea-a8b379c9a199",
		key: EPerformancePermissionKey.CREATE_ACHIEVEMENT,
		applicationKey: EApplicationKey.PERFORMANCE,
		name: {
			am: "ተግባር መፈፀም መፍጠር",
			en: "Create Achievement",
		},
	},

	{
		id: "019b5991-3255-721f-ab69-8873d798d819",
		key: EPerformancePermissionKey.UPDATE_ACHIEVEMENT,
		applicationKey: EApplicationKey.PERFORMANCE,
		name: {
			am: "ተግባር መፈፀም ማሻሻል",
			en: "Update Achievement",
		},
	},

	{
		id: "019b5991-4cdd-739a-ad30-fcbbba27b525",
		key: EPerformancePermissionKey.DELETE_ACHIEVEMENT,
		applicationKey: EApplicationKey.PERFORMANCE,
		name: {
			am: "ተግባር መፈፀም ማጥፋት",
			en: "Delete Achievement",
		},
	},

	{
		id: "019b5991-6185-75d6-bb1d-44b3d00cf0c5",
		key: EPerformancePermissionKey.VIEW_ACHIEVEMENT,
		applicationKey: EApplicationKey.PERFORMANCE,
		name: {
			am: "ተግባር መፈፀም መመልከት",
			en: "View Achievement",
		},
	},

	{
		id: "019d9a10-a1b2-73c6-ad5b-43a992ce839a",
		key: EPerformancePermissionKey.APPROVE_ACHIEVEMENT,
		applicationKey: EApplicationKey.PERFORMANCE,
		name: {
			am: "ተግባር መፈፀም ማጽደቅ",
			en: "Approve Achievement",
		},
	},

	// Detail Task
	{
		id: "019b5991-755f-71cc-b342-c8aede729122",
		key: EPerformancePermissionKey.CREATE_DETAIL_TASK,
		applicationKey: EApplicationKey.PERFORMANCE,
		name: {
			am: "ዝርዝር ተግባር መፍጠር",
			en: "Create Detail Task",
		},
	},

	{
		id: "019b5991-8923-739f-8c61-7779db06125d",
		key: EPerformancePermissionKey.UPDATE_DETAIL_TASK,
		applicationKey: EApplicationKey.PERFORMANCE,
		name: {
			am: "ዝርዝር ተግባር ማሻሻል",
			en: "Update Detail Task",
		},
	},

	{
		id: "019b5991-9e09-758a-8342-f60b864a5f78",
		key: EPerformancePermissionKey.DELETE_DETAIL_TASK,
		applicationKey: EApplicationKey.PERFORMANCE,
		name: {
			am: "ዝርዝር ተግባር ማጥፋት",
			en: "Delete Detail Task",
		},
	},

	{
		id: "019b5991-b180-709e-847d-0237d90d97d4",
		key: EPerformancePermissionKey.VIEW_DETAIL_TASK,
		applicationKey: EApplicationKey.PERFORMANCE,
		name: {
			am: "ዝርዝር ተግባር መመልከት",
			en: "View Detail Task",
		},
	},

	// Expectation
	{
		id: "019b5991-c245-722e-ab41-ca247188c3fb",
		key: EPerformancePermissionKey.CREATE_EXPECTATION,
		applicationKey: EApplicationKey.PERFORMANCE,
		name: {
			am: "የሚጠበቅ ውጤት መፍጠር",
			en: "Create Expectation",
		},
	},

	{
		id: "019b5991-d37a-718e-a0c9-efd15c804301",
		key: EPerformancePermissionKey.UPDATE_EXPECTATION,
		applicationKey: EApplicationKey.PERFORMANCE,
		name: {
			am: "የሚጠበቅ ውጤት ማሻሻል",
			en: "Update Expectation",
		},
	},

	{
		id: "019b5991-e975-7795-8641-68111da9b3cc",
		key: EPerformancePermissionKey.DELETE_EXPECTATION,
		applicationKey: EApplicationKey.PERFORMANCE,
		name: {
			am: "የሚጠበቅ ውጤት ማጥፋት",
			en: "Delete Expectation",
		},
	},

	{
		id: "019b5991-f9cc-734b-8480-a450835091bc",
		key: EPerformancePermissionKey.VIEW_EXPECTATION,
		applicationKey: EApplicationKey.PERFORMANCE,
		name: {
			am: "የሚጠበቅ ውጤት መመልከት",
			en: "View Expectation",
		},
	},

	// Weekly Expectation
	{
		id: "019c9b20-d1a7-73c6-ad5b-43a992ce839a",
		key: EPerformancePermissionKey.CREATE_WEEKLY_EXPECTATION,
		applicationKey: EApplicationKey.PERFORMANCE,
		name: {
			am: "ሳምንታዊ የሚጠበቅ ውጤት መፍጠር",
			en: "Create Weekly Expectation",
		},
	},
	{
		id: "019c9b20-e613-70ba-8ac4-e92c9dafbf45",
		key: EPerformancePermissionKey.UPDATE_WEEKLY_EXPECTATION,
		applicationKey: EApplicationKey.PERFORMANCE,
		name: {
			am: "ሳምንታዊ የሚጠበቅ ውጤት ማሻሻል",
			en: "Update Weekly Expectation",
		},
	},
	{
		id: "019c9b20-f6a2-70ee-9ee5-40169980249c",
		key: EPerformancePermissionKey.DELETE_WEEKLY_EXPECTATION,
		applicationKey: EApplicationKey.PERFORMANCE,
		name: {
			am: "ሳምንታዊ የሚጠበቅ ውጤት ማጥፋት",
			en: "Delete Weekly Expectation",
		},
	},
	{
		id: "019c9b21-094a-74dc-be2e-a55fdbef0b9f",
		key: EPerformancePermissionKey.VIEW_WEEKLY_EXPECTATION,
		applicationKey: EApplicationKey.PERFORMANCE,
		name: {
			am: "ሳምንታዊ የሚጠበቅ ውጤት መመልከት",
			en: "View Weekly Expectation",
		},
	},

	// Major Task
	{
		id: "019b5992-0a8c-70ba-9644-258d951c62d5",
		key: EPerformancePermissionKey.CREATE_MAJOR_TASK,
		applicationKey: EApplicationKey.PERFORMANCE,
		name: {
			am: "ዋና ዋና ተግባር መፍጠር",
			en: "Create Major Task",
		},
	},

	{
		id: "019b5992-1ca2-738e-96b7-a418fef4d5d1",
		key: EPerformancePermissionKey.UPDATE_MAJOR_TASK,
		applicationKey: EApplicationKey.PERFORMANCE,
		name: {
			am: "ዋና ዋና ተግባር ማሻሻል",
			en: "Update Major Task",
		},
	},

	{
		id: "019b5992-32c6-76e1-a8aa-1c3aa33a2074",
		key: EPerformancePermissionKey.DELETE_MAJOR_TASK,
		applicationKey: EApplicationKey.PERFORMANCE,
		name: {
			am: "ዋና ዋና ተግባር ማጥፋት",
			en: "Delete Major Task",
		},
	},

	{
		id: "019b5992-4b68-7657-9d68-3f3cbf37d327",
		key: EPerformancePermissionKey.VIEW_MAJOR_TASK,
		applicationKey: EApplicationKey.PERFORMANCE,
		name: {
			am: "ዋና ዋና ተግባር መመልከት",
			en: "View Major Task",
		},
	},

	// OKR Report
	{
		id: "019b5992-6139-724b-b45f-b173e26e0451",
		key: EPerformancePermissionKey.CREATE_OKR_REPORT,
		applicationKey: EApplicationKey.PERFORMANCE,
		name: {
			am: "አፈፃፀም መፍጠር",
			en: "Create OKR Report",
		},
	},

	{
		id: "019b5992-759c-7199-8826-e7e6d2ba3609",
		key: EPerformancePermissionKey.UPDATE_OKR_REPORT,
		applicationKey: EApplicationKey.PERFORMANCE,
		name: {
			am: "አፈፃፀም ማሻሻል",
			en: "Update OKR Report",
		},
	},

	{
		id: "019b5992-8494-7317-9b5a-da863ef18af8",
		key: EPerformancePermissionKey.DELETE_OKR_REPORT,
		applicationKey: EApplicationKey.PERFORMANCE,
		name: {
			am: "አፈፃፀም ማጥፋት",
			en: "Delete OKR Report",
		},
	},

	{
		id: "019b5992-9d4f-7433-b027-b9aff3b06b5a",
		key: EPerformancePermissionKey.VIEW_OKR_REPORT,
		applicationKey: EApplicationKey.PERFORMANCE,
		name: {
			am: "አፈፃፀም መመልከት",
			en: "View OKR Report",
		},
	},

	// Additional Task
	{
		id: "019c8a10-d1a7-73c6-ad5b-43a992ce839a",
		key: EPerformancePermissionKey.CREATE_ADDITIONAL_TASK,
		applicationKey: EApplicationKey.PERFORMANCE,
		name: {
			am: "ተጨማሪ ተግባር መፍጠር",
			en: "Create Additional Task",
		},
	},
	{
		id: "019c8a10-e613-70ba-8ac4-e92c9dafbf45",
		key: EPerformancePermissionKey.UPDATE_ADDITIONAL_TASK,
		applicationKey: EApplicationKey.PERFORMANCE,
		name: {
			am: "ተጨማሪ ተግባር ማሻሻል",
			en: "Update Additional Task",
		},
	},
	{
		id: "019c8a10-f6a2-70ee-9ee5-40169980249c",
		key: EPerformancePermissionKey.DELETE_ADDITIONAL_TASK,
		applicationKey: EApplicationKey.PERFORMANCE,
		name: {
			am: "ተጨማሪ ተግባር ማጥፋት",
			en: "Delete Additional Task",
		},
	},
	{
		id: "019c8a11-094a-74dc-be2e-a55fdbef0b9f",
		key: EPerformancePermissionKey.VIEW_ADDITIONAL_TASK,
		applicationKey: EApplicationKey.PERFORMANCE,
		name: {
			am: "ተጨማሪ ተግባር መመልከት",
			en: "View Additional Task",
		},
	},

	// Dashboard
	{
		id: "019bc1d6-6e5a-71dd-814f-38d57799cda9",
		key: EPerformancePermissionKey.VIEW_EMPLOYEE_PERFORMANCE_DASHBOARD,
		applicationKey: EApplicationKey.PERFORMANCE,
		name: {
			am: "የሰራተኛ አፈፃፀም ዳሽቦርድ መመልከት",
			en: "View Employee Performance Dashboard",
		},
	},
	{
		id: "019bc1d6-8479-74e1-8b7e-ee2a1c1e7388",
		key: EPerformancePermissionKey.VIEW_TEAM_PERFORMANCE_DASHBOARD,
		applicationKey: EApplicationKey.PERFORMANCE,
		name: {
			am: "የቡድን መሪ አፈፃፀም ዳሽቦርድ መመልከት",
			en: "View Team Performance Dashboard",
		},
	},
	{
		id: "019bc1d6-99c2-75fc-8cd9-8a12807a22d0",
		key: EPerformancePermissionKey.VIEW_DIRECTOR_PERFORMANCE_DASHBOARD,
		applicationKey: EApplicationKey.PERFORMANCE,
		name: {
			am: "የዳይሬክተር አፈፃፀም ዳሽቦርድ መመልከት",
			en: "View Director Performance Dashboard",
		},
	},
];
