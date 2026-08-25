import { PositionType } from "@/so/entities/iam/organization-structure/position-type.entity";
import { Permission } from "@/so/entities/iam/user/permission.entity";
import { Role } from "@/so/entities/iam/user/role.entity";
import {
	EApplicationKey,
	EPermissionKey,
	EPositionTypeKey,
	ERoleKey,
} from "@/so/utils/enums/seed.enum";
import {
	TPositionTypePermissionSeedInput,
	TRolePermissionSeedInput,
} from "./seed-extractor";
import { seedPerformancePermissions } from "../permission/performance/performance.seed.permissions";
import { seedPerformancePositionTypePermissionsWithKeys } from "../permission/performance/performance.seed.position-type.permission";
import { EPerformancePermissionKey } from "@/so/utils/enums/performance/performance.permission.enum";
import { seedPerformanceRolePermissionsWithKeys } from "../permission/performance/performance.seed.role.permission";
import { Application } from "@/so/entities/iam/user/application.entity";
import { seedIamRolePermissions } from "../permission/iam/iam.seed.permissions";
import { seedIamRolePermissionsWithKeys } from "../permission/iam/iam.seed.role.permission";
import { EIamPermissionKey } from "@/so/utils/enums/iam/iam.permission.enum";
import { seedRecordPermissions } from "../permission/record/record.seed.permissions";
import { seedRecordRolePermissionsWithKeys } from "../permission/record/record.seed.role.permissions";
import { ERecordPermissionKey } from "@/so/utils/enums/record/record.permission.enum";
import { ETemplatePermissionKey } from "@/so/utils/enums/record/template.permission.enum";
import { seedDmsPermissions } from "../permission/dms/dms.seed.permissions";
import { seedChroniclePermissions } from "../permission/chronicle/chronicle.seed.permissions";
import { EDmsPermissionKey } from "@/so/utils/enums/dms/dms.permission.enum";
import { EPlanTimeframe } from "@/so/utils/enums/performance/plan.enum";
import { PositionTypeConfiguration } from "@/so/entities/iam/organization-structure/position-type-configuration.entity";
import { EChroniclePermissionKey } from "@/so/utils/enums/chronicle/chronicle.permission.enum";

export const seedRoles: Role[] = [
	{
		key: ERoleKey.SUPER_ADMIN,
		name: {
			am: "ዋና ተቆጣጣሪ",
			en: "Super Admin",
		},
		id: "520836ee-dc13-4c08-b572-8eced5bfd309",
	},
	{
		key: ERoleKey.ORGANIZATION_ADMIN,
		name: {
			am: "የመስሪያ ቤት ዋና ተቆጣጣሪ",
			en: "Organization Admin",
		},
		id: "b2de1eae-ef93-4e90-8ec9-351f0dd8a6a9",
	},
	{
		key: ERoleKey.UNIT_ADMIN,
		name: {
			am: "የመስሪያ ቤት ጽሕፈት ቤት ዋና ተቆጣጣሪ",
			en: "Organization Unit Admin",
		},
		id: "b3a9a5b5-9825-4290-8498-c62fb5925acd",
	},
	{
		key: ERoleKey.GUEST,
		name: {
			am: "ተጠቃሚ",
			en: "Guest",
		},
		id: "ffe82427-ab16-4571-913c-553deb1b0f0f",
	},
	{
		key: ERoleKey.PEOPLE_OPERATION,
		name: {
			am: "የሰው ኃይል ኦፕሬሽን",
			en: "People Operation",
		},
		id: "9f9c0c2e-4b0b-4a75-8b57-2e2c3f6d8a11",
	},
];

export const seedRolePermissionsWithKeys: TRolePermissionSeedInput<
	| EPermissionKey
	| EPerformancePermissionKey
	| EIamPermissionKey
	| ERecordPermissionKey
	| ETemplatePermissionKey
	| EDmsPermissionKey
	| EChroniclePermissionKey
>[] = [
	{
		roleKey: ERoleKey.SUPER_ADMIN,
		permissionKeys: [
			EPermissionKey.CREATE_ORGANIZATION,
			EPermissionKey.ACTIVATE_ORGANIZATION,
			EPermissionKey.CAN_ACTIVATE_USER,
			EPermissionKey.CAN_VIEW_ALL_USERS,
			EPermissionKey.MANAGE_ORGANIZATION_ADMIN,
			EPermissionKey.MANAGE_UNIT_ADMIN,
			EPermissionKey.DEBAR_ORGANIZATION,
			EPermissionKey.CAN_SET_USER_REQUIREMENT_DOCUMENT,
			EPermissionKey.CAN_APPROVE_NEW_USER,
			EPermissionKey.CAN_APPROVE_EMPLOYEE_POSITION_CHANGE,
			EPermissionKey.CAN_VIEW_EMPLOYEE_POSITION_CHANGE_REQUESTS,
			// EPermissionKey.CAN_MANAGE_POSITION_TYPE_WITHOUT_UNIT,
			EPermissionKey.CAN_MANAGE_CUSTOMER_COMPLAINTS,
			EPermissionKey.CAN_SEE_UNITS_DASHBOARD,
			EPermissionKey.CAN_SEARCH_RECORDS,
			EDmsPermissionKey.CAN_VIEW_DMS_REPORTS,
			EIamPermissionKey.CREATE_SITE,
			EIamPermissionKey.FIND_ALL_SITE,
			EIamPermissionKey.UPDATE_SITE,
			EIamPermissionKey.DELETE_SITE,

			EIamPermissionKey.CREATE_SYSTEM_SETTING,
			EIamPermissionKey.UPDATE_SYSTEM_SETTING,
			EIamPermissionKey.DELETE_SYSTEM_SETTING,
		],
	},
	{
		roleKey: ERoleKey.ORGANIZATION_ADMIN,
		permissionKeys: [
			EPermissionKey.CAN_MANAGE_SETTINGS,
			EPermissionKey.CAN_UPLOAD_USER_CSV,
			EPermissionKey.CAN_CHANGE_USERS_PROFILE,
			EPermissionKey.CREATE_EMPLOYEE,
			EPermissionKey.DEACTIVATE_EMPLOYEE,
			EPermissionKey.CAN_EXPORT_UNIT_USER,
			EPermissionKey.CREATE_ORGANIZATION_SETTING,
			EPermissionKey.UPDATE_ORGANIZATION_SETTING,
			EPermissionKey.DELETE_ORGANIZATION_SETTING,
			EPermissionKey.VIEW_ORGANIZATION_SETTING,
			EPermissionKey.MANAGE_ORGANIZATION_SETTING_FILES,
			EIamPermissionKey.CREATE_UNIT,
			EIamPermissionKey.UPDATE_UNIT,
			EIamPermissionKey.DELETE_UNIT,
			EPermissionKey.MANAGE_UNIT_ADMIN,
			EPermissionKey.CAN_APPROVE_EMPLOYEE_POSITION_CHANGE,
			EPermissionKey.CAN_VIEW_EMPLOYEE_POSITION_CHANGE_REQUESTS,
			EDmsPermissionKey.CAN_VIEW_DMS_REPORTS,
			EChroniclePermissionKey.VIEW_ACTIVITY_AUDIT,
		],
	},
	{
		roleKey: ERoleKey.UNIT_ADMIN,
		permissionKeys: [
			EPermissionKey.CAN_MANAGE_SETTINGS,
			EPermissionKey.CAN_VIEW_ALL_USERS,
			EPermissionKey.CAN_UPLOAD_USER_CSV,
			EPermissionKey.CAN_CREATE_RECORD,
			EPermissionKey.CAN_MANAGE_RECORD_TAG,
			EPermissionKey.CAN_MANAGE_RECORD_SEQUENCE,
			EPermissionKey.CAN_MANAGE_RECORD_FORWARD_ROUTE,
			EPermissionKey.CREATE_EMPLOYEE,
			EPermissionKey.CAN_EXPORT_UNIT_USER,
			EPermissionKey.CAN_CHANGE_USERS_PROFILE,
			EPermissionKey.DEACTIVATE_EMPLOYEE,
			EPermissionKey.CAN_MANAGE_USERS_ACCOUNT_CONFIGURATION,
			EIamPermissionKey.CREATE_UNIT,
			EIamPermissionKey.UPDATE_UNIT,
			EIamPermissionKey.DELETE_UNIT,
			EIamPermissionKey.CREATE_UNIT_CONFIGURATION,
			EIamPermissionKey.UPDATE_UNIT_CONFIGURATION,
			EIamPermissionKey.DELETE_UNIT_CONFIGURATION,
			EDmsPermissionKey.CAN_VIEW_DMS_REPORTS,
			EChroniclePermissionKey.VIEW_ACTIVITY_AUDIT,
		],
	},
	{
		roleKey: ERoleKey.GUEST,
		permissionKeys: [
			EPermissionKey.CAN_CREATE_RECORD,
			EDmsPermissionKey.CAN_VIEW_DMS_REPORTS,
		],
	},
	...seedIamRolePermissionsWithKeys,
	...seedPerformanceRolePermissionsWithKeys,
	...seedRecordRolePermissionsWithKeys,
];

export const seedPositionTypePermissionsWithKeys: TPositionTypePermissionSeedInput<
	EPermissionKey | EPerformancePermissionKey | EDmsPermissionKey
>[] = [
	{
		positionTypeKey: EPositionTypeKey.EMPLOYEE,
		permissionKeys: [EDmsPermissionKey.CAN_VIEW_DMS_REPORTS],
	},
	{
		positionTypeKey: EPositionTypeKey.RECORD_OFFICER,
		permissionKeys: [
			EPermissionKey.MANAGE_ORGANIZATIONAL_SEAL,
			EPermissionKey.CAN_DISPATCH_RECORDS,
			EPermissionKey.CAN_MANAGE_SEAL_AND_SIGNATURE,
			EPermissionKey.CAN_VIEW_APPROVAL_DETAILS,
			EPermissionKey.UPLOAD_NON_SMART_OFFICE_RECORD,
			EPermissionKey.CAN_LOCK_RECORD,
			EDmsPermissionKey.CAN_VIEW_DMS_REPORTS,
		],
	},
	{
		positionTypeKey: EPositionTypeKey.DEPUTY,
		permissionKeys: [
			EPermissionKey.CAN_SEND_TO_RO,
			EPermissionKey.CAN_SEND_EXTERNAL_RECORD_TO_RO,
			EPermissionKey.CAN_SEND_INTERNAL_RECORD_TO_RO,
			EPermissionKey.CAN_DISPATCH_INTERNAL_MEMO,
			EPermissionKey.CAN_APPROVE_RECORDS,
			EPermissionKey.HAS_TEETHER,
			EPermissionKey.CAN_CREATE_RECORD,
			EPermissionKey.CAN_CREATE_SECURE_RECORD,
			EPermissionKey.CAN_CREATE_URGENT_RECORD,
			EDmsPermissionKey.CAN_VIEW_DMS_REPORTS,
		],
	},
	{
		positionTypeKey: EPositionTypeKey.OFFICE_HEAD,
		permissionKeys: [
			EPermissionKey.CAN_SEND_TO_RO,
			EPermissionKey.CAN_APPROVE_RECORDS,
			EPermissionKey.HAS_TEETHER,
			EPermissionKey.CAN_CREATE_RECORD,
			EPermissionKey.CAN_CREATE_URGENT_RECORD,
			EPermissionKey.CAN_SEND_EXTERNAL_RECORD_TO_RO,
			EPermissionKey.CAN_SEND_INTERNAL_RECORD_TO_RO,
			EPermissionKey.CAN_DISPATCH_INTERNAL_MEMO,
			EPermissionKey.CAN_CREATE_SECURE_RECORD,
			EDmsPermissionKey.CAN_VIEW_DMS_REPORTS,
		],
	},
	{
		positionTypeKey: EPositionTypeKey.DIRECTOR,
		permissionKeys: [
			EPermissionKey.CAN_SEND_TO_RO,
			EPermissionKey.CAN_APPROVE_RECORDS,
			EPermissionKey.HAS_TEETHER,
			EPermissionKey.CAN_CREATE_RECORD,
			EPermissionKey.CAN_CREATE_SECURE_RECORD,
			EPermissionKey.CAN_SEND_INTERNAL_RECORD_TO_RO,
			EPermissionKey.CAN_DISPATCH_INTERNAL_MEMO,
			EDmsPermissionKey.CAN_VIEW_DMS_REPORTS,
		],
	},
	{
		positionTypeKey: EPositionTypeKey.INTERNAL_DIRECTOR,
		permissionKeys: [
			EPermissionKey.CAN_SEND_TO_RO,
			EPermissionKey.CAN_APPROVE_RECORDS,
			EPermissionKey.HAS_TEETHER,
			EPermissionKey.CAN_CREATE_RECORD,
			EPermissionKey.CAN_CREATE_SECURE_RECORD,
			EPermissionKey.CAN_DISPATCH_INTERNAL_MEMO,
			EDmsPermissionKey.CAN_VIEW_DMS_REPORTS,
		],
	},
	{
		positionTypeKey: EPositionTypeKey.FINANCE,
		permissionKeys: [
			EPermissionKey.CAN_CREATE_RECORD,
			EDmsPermissionKey.CAN_VIEW_DMS_REPORTS,
		],
	},
	{
		positionTypeKey: EPositionTypeKey.FINANCE_EXECUTIVE,
		permissionKeys: [
			EPermissionKey.CAN_SEND_TO_RO,
			EPermissionKey.CAN_APPROVE_RECORDS,
			EPermissionKey.HAS_TEETHER,
			EPermissionKey.CAN_CREATE_RECORD,
			EPermissionKey.CAN_CREATE_SECURE_RECORD,
			EPermissionKey.CAN_SEND_INTERNAL_RECORD_TO_RO,
			EPermissionKey.CAN_DISPATCH_INTERNAL_MEMO,
			EDmsPermissionKey.CAN_VIEW_DMS_REPORTS,
		],
	},
	{
		positionTypeKey: EPositionTypeKey.TEAM_LEADER,
		permissionKeys: [
			EPermissionKey.CAN_APPROVE_RECORDS,
			EPermissionKey.HAS_TEETHER,
			EPermissionKey.CAN_CREATE_RECORD,
			EDmsPermissionKey.CAN_VIEW_DMS_REPORTS,
		],
	},
	...seedPerformancePositionTypePermissionsWithKeys,
];

export const seedPermissions: Permission[] = [
	{
		id: "a9a7c0fa-e4fc-4c0e-b1c2-f74f9da40421",
		key: EPermissionKey.CREATE_ORGANIZATION,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "የመስሪያ ቤት መፍጠር",
			en: "Create Organization",
		},
	},
	{
		id: "c807691b-2693-4079-9dc5-1e080b67006c",
		key: EPermissionKey.ACTIVATE_ORGANIZATION,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "የመስሪያ ቤት አስተካክል",
			en: "Activate Organization",
		},
	},
	{
		id: "c4efdf24-956e-4310-bb49-46f2385450b3",
		key: EPermissionKey.HAS_TEETHER,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "ቲተር አለው",
			en: "Has Teether",
		},
	},
	{
		id: "b10a3a35-daab-45b7-80d7-c8312f088baa",
		key: EPermissionKey.MANAGE_ORGANIZATIONAL_SEAL,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "የድርጅቱ ማኅተም መጠቀም ይችላል",
			en: "Can Manage Organizational Seal",
		},
	},
	{
		id: "2ae426c1-02a3-4c4d-bd93-dbfcbe6abb0e",
		key: EPermissionKey.CAN_SEND_TO_RO,
		applicationKey: EApplicationKey.RECORD,
		name: {
			am: "ወደ  መላክ ይችላል",
			en: "Can Dispatch Records",
		},
	},
	{
		id: "e356e510-da06-40b5-aaa3-76558085fdd0",
		key: EPermissionKey.CAN_DISPATCH_RECORDS,
		applicationKey: EApplicationKey.RECORD,
		name: {
			am: "ደብዳቤ ማስተላለፍ ይችላል",
			en: "Can Dispatch Records",
		},
	},
	{
		id: "9a410b2e-0f9c-4e5a-bb16-2be8c75c1ac9",
		key: EPermissionKey.CAN_APPROVE_RECORDS,
		applicationKey: EApplicationKey.RECORD,
		name: {
			am: "ደብዳቤ ማፅደቅ ይችላል",
			en: "Can Approve Records",
		},
	},
	{
		id: "d61c1cb2-b4f6-4b44-95e0-dfc4ff68a3b6",
		key: EPermissionKey.CAN_MANAGE_SEAL_AND_SIGNATURE,
		applicationKey: EApplicationKey.RECORD,
		name: {
			am: "ማኅተምን እና ፊርማን መቆጣጠር ይችላል",
			en: "Can Manage Seal and Signature",
		},
	},
	{
		id: "7ef5a5bb-c75d-4a2b-975a-c1d4b8960138",
		key: EPermissionKey.CAN_MANAGE_DELEGATION,
		applicationKey: EApplicationKey.RECORD,
		name: {
			am: "ተወካይነትን መቆጣጠር ይችላል",
			en: "Can Manage Delegation",
		},
	},
	{
		id: "c29e3f2a-cda5-4d7d-9b47-8a024b8f7198",
		key: EPermissionKey.CAN_VIEW_APPROVAL_DETAILS,
		applicationKey: EApplicationKey.RECORD,
		name: {
			am: "የማፅደቂያ ዝርዝሮችን ማየት ይችላል",
			en: "Can View Approval Details",
		},
	},
	{
		id: "14f438c6-9295-44a0-a4f3-4ac9855efc37",
		key: EPermissionKey.CAN_ACTIVATE_USER,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "ተጠቃሚዎችን መቆጣጠር ይችላል",
			en: "Can Activate/Deactivate User",
		},
	},
	{
		id: "7f4c8656-cdd8-4b8e-9b48-798372c23d85",
		key: EPermissionKey.CAN_MANAGE_SETTINGS,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "መቼት መቆጣጠር ይችላል",
			en: "Can Manage Settings",
		},
	},
	{
		id: "2cd9e3c5-bd41-48f3-a849-f497b18b2905",
		key: EPermissionKey.MANAGE_ORGANIZATION_ADMIN,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "መቼት መቆጣጠር ይችላል",
			en: "Can Manage Settings",
		},
	},
	{
		id: "257d8c6e-ef30-4510-892f-d4a2ad4c814d",
		key: EPermissionKey.MANAGE_UNIT_ADMIN,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "የጽሕፈት ቤት መቼት መቆጣጠር ይችላል",
			en: "Can Manage Unit Settings",
		},
	},
	{
		id: "457a3659-ed96-456a-a6a1-2881226a86ec",
		key: EPermissionKey.DEBAR_ORGANIZATION,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "መቼት መቆጣጠር ይችላል",
			en: "Can Manage Settings",
		},
	},
	{
		id: "ebd8cf49-243d-4887-b2c9-cbe61e86a17a",
		key: EPermissionKey.CAN_UPLOAD_USER_CSV,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "የሰራተኞችን መረጃ መጫን ይችላል",
			en: "Can Upload User CSV",
		},
	},
	{
		id: "d2f8b0c1-3e4a-4c5b-9f6d-7f8c9e1a2b3c",
		key: EPermissionKey.CAN_SEE_MOVEMENT_SLIP,
		applicationKey: EApplicationKey.RECORD,
		name: {
			am: "እንቅስቃሴ ሰሌዳ መመልከት ይችላል",
			en: "Can See Movement Slip",
		},
	},
	{
		id: "6889a38e-aa3c-8001-b912-053f60345d05",
		key: EPermissionKey.UPLOAD_NON_SMART_OFFICE_RECORD,
		applicationKey: EApplicationKey.RECORD,
		name: {
			am: "የስማርት ቢሮ ተጠቃሚ ያልሆነ ደብዳቤ መጫን ይችላል",
			en: "Can Upload Non-Smart Office Record",
		},
	},
	{
		id: "1d5efce0-37f8-49cf-a991-a4cddb405045",
		key: EPermissionKey.CAN_CREATE_SECURE_RECORD,
		applicationKey: EApplicationKey.RECORD,
		name: {
			am: "የተጠበቀ ደብዳቤ መፍጠር ይችላል",
			en: "Can Create Secure Record",
		},
	},
	{
		id: "1d5efce0-37f8-49cf-a991-a4cddb405046",
		key: EPermissionKey.CAN_LOCK_RECORD,
		applicationKey: EApplicationKey.RECORD,
		name: {
			am: "ደብዳቤ መቆለፍ ይችላል",
			en: "Can Lock Record",
		},
	},
	{
		id: "fceaa4c5-621f-45ce-b5a7-0ffc9e366fe1",
		key: EPermissionKey.CAN_SET_USER_REQUIREMENT_DOCUMENT,
		applicationKey: EApplicationKey.RECORD,
		name: {
			am: "ተመዝጋቢዎች የሚያስገቡትን መረጃ መቆጣጠር ይችላል",
			en: "Can Set User Requirement Document",
		},
	},
	{
		id: "31a39f88-47c0-4322-80ef-f397a6791ff2",
		key: EPermissionKey.CAN_APPROVE_NEW_USER,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "አዲስ ተመዝጋቢ ማፅደቅ ይችላል",
			en: "Can Approve New User",
		},
	},
	{
		id: "e7a8b9c0-d1e2-4f3a-8b5c-6d7e8f9a0b1c",
		key: EPermissionKey.CAN_APPROVE_EMPLOYEE_POSITION_CHANGE,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "የቦታ ለውጥ ጥያቄ ማፅደቅ ይችላል",
			en: "Can Approve Employee Position Change",
		},
	},
	{
		id: "f8b9c0d1-e2f3-4a5b-9c6d-7e8f9a0b1c2d",
		key: EPermissionKey.CAN_VIEW_EMPLOYEE_POSITION_CHANGE_REQUESTS,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "የቦታ ለውጥ ጥያቄዎችን ማየት ይችላል",
			en: "Can View Employee Position Change Requests",
		},
	},
	{
		id: "7b32dd22-3114-401b-817a-56ab44d60599",
		key: EPermissionKey.CAN_CREATE_RESOURCE,
		applicationKey: EApplicationKey.BOOKING,
		name: {
			am: "የሚከራሩ ንብረቶችን መፍጠር ይችላል",
			en: "Can Create Resource",
		},
	},
	{
		id: "db09304f-f78d-4d46-98c4-718ce8814608",
		key: EPermissionKey.CAN_UPDATE_RESOURCE,
		applicationKey: EApplicationKey.BOOKING,
		name: {
			am: "የሚከራሩ ንብረቶችን ማዘመን ይችላል",
			en: "Can Update Resource",
		},
	},
	{
		id: "25279c94-1211-4ab0-9cd5-e87892ec4df4",
		key: EPermissionKey.CAN_DELETE_RESOURCE,
		applicationKey: EApplicationKey.BOOKING,
		name: {
			am: "የሚከራሩ ንብረቶችን ማጥፋት ይችላል",
			en: "Can Delete Resource",
		},
	},
	{
		id: "630bb980-f764-4f2f-8371-28ebb6b742d3",
		key: EPermissionKey.CAN_CREATE_DISCOUNT,
		applicationKey: EApplicationKey.BOOKING,
		name: {
			am: "ቅናሻችን መፍጠር ይችላል",
			en: "Can Create Discount",
		},
	},
	{
		id: "4280bb11-3bf9-413d-bf35-05c53b2463f3",
		key: EPermissionKey.CAN_UPDATE_DISCOUNT,
		applicationKey: EApplicationKey.BOOKING,
		name: {
			am: "ቅናሻችን ማዘመን ይችላል",
			en: "Can Update Discount",
		},
	},
	{
		id: "7564b251-cdef-4372-851a-49c8072c4821",
		key: EPermissionKey.CAN_DELETE_DISCOUNT,
		applicationKey: EApplicationKey.BOOKING,
		name: {
			am: "ቅናሾችን ማጥፋት ይችላል",
			en: "Can Delete Discount",
		},
	},
	{
		id: "59611b81-bfdf-469a-b5dd-d27e7f0fc319",
		key: EPermissionKey.CAN_VIEW_DISCOUNT,
		applicationKey: EApplicationKey.BOOKING,
		name: {
			am: "ቅናሾችን ማየት ይችላል",
			en: "Can View Discount",
		},
	},
	{
		id: "c2566286-248e-4cb4-923d-b113d6a5d4ba",
		key: EPermissionKey.CAN_CHANGE_USERS_PROFILE,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "ተጠቃሚዎች መግለጫ መቀየር ይችላል",
			en: "Can Change Users Profile",
		},
	},
	// {
	// 	id: "5d3c3a17-7389-466f-a4be-8eb56c3d02f1",
	// 	key: EPermissionKey.CAN_MANAGE_POSITION_TYPE_WITHOUT_UNIT,
	// 	name: {
	// 		am: "የማንኛውም ዩኒት ቦታ ያልተያዘ የስራ ክፍሎችን መቆጣጠር ይችላል።",
	// 		en: "Can manage position types that are not assigned to any unit.",
	// 	},
	// },
	{
		id: "e79c8afb-3c33-4655-a7e7-86ce98023093",
		key: EPermissionKey.CAN_MANAGE_CUSTOMER_COMPLAINTS,
		applicationKey: EApplicationKey.RECORD,
		name: {
			am: "ሁሉንም ደንበኞች ክስተቶች መመልከትና መንቀሳቀስ ይችላሉ",
			en: "Can view and manage all customer complaints",
		},
	},
	{
		id: "4052b7b8-e9f6-4bfe-9b93-eb59f9e4e576",
		key: EPermissionKey.CREATE_EMPLOYEE,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "ሰራተኞችን መመደብ/መፍጠር ይችላሉ",
			en: "Can create employees",
		},
	},
	{
		id: "965ec76d-bbdb-47a1-a916-07c52f609fa7",
		key: EPermissionKey.DEACTIVATE_EMPLOYEE,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "ሰራተኞችን ማባረር ይችላሉ",
			en: "Can deactivate employees",
		},
	},
	{
		id: "019cbdc6-3d7a-73aa-ac57-51436dfa50e9",
		key: EPermissionKey.ACTIVATE_EMPLOYEE,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "ሰራተኞችን መቀበል ይችላሉ",
			en: "Can activate employees",
		},
	},
	{
		id: "68bebc03-c1a8-832f-ae5a-b66553e6bcef",
		key: EPermissionKey.CAN_EXPORT_UNIT_USER,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "የተቀጣሪዎችን መረጃ ማውጣት ይችላሉ",
			en: "Can Export Unit Users",
		},
	},
	{
		id: "36d78980-6f8e-4e4e-b5d9-071794f0ad4b",
		key: EPermissionKey.CAN_SEE_UNITS_DASHBOARD,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "የክፍሎች ዳሽቦርድ ማየት ይችላሉ",
			en: "Can See Units Dashboard",
		},
	},
	{
		id: "07f9916e-4277-4571-88f0-39398aec85ca",
		key: EPermissionKey.CAN_SEARCH_RECORDS,
		applicationKey: EApplicationKey.RECORD,
		name: {
			am: "የሁሉንም መስሪያ ቤት ደብዳቤ ማየት ይችላል",
			en: "Can View All Organizaiton Users",
		},
	},
	{
		id: "c1d32f7f-bb96-4e08-9e9f-c5a0f371fd09",
		key: EPermissionKey.CAN_CREATE_URGENT_RECORD,
		applicationKey: EApplicationKey.RECORD,
		name: {
			am: "የአስቸኳይ መዝገብ መፍጠር ይችላል",
			en: "Can Create Urgent Record",
		},
	},
	{
		id: "a83825b9-9806-4918-bc10-56226bbe41d4",
		key: EPermissionKey.CAN_CREATE_RECORD,
		applicationKey: EApplicationKey.RECORD,
		name: {
			am: "መዝገብ መፍጠር ይችላል",
			en: "Can Create Record",
		},
	},
	{
		id: "99a26679-86a2-4348-ba6e-dc1aa97ed87e",
		key: EPermissionKey.CAN_SEND_EXTERNAL_RECORD_TO_RO,
		applicationKey: EApplicationKey.RECORD,
		name: {
			am: "ውጪ መዝገብ ማስተላለፍ ይችላል",
			en: "Can Dispatch External Record",
		},
	},
	{
		id: "2150878b-3038-4978-be53-7a542902f95d",
		key: EPermissionKey.CAN_DISPATCH_INTERNAL_MEMO,
		applicationKey: EApplicationKey.RECORD,
		name: {
			am: "ውስጥ ሚሞ ማስተላለፍ ይችላል",
			en: "Can Dispatch Internal Memo",
		},
	},
	{
		id: "2d9364d3-034a-43b9-b24b-691d73dbd98b",
		key: EPermissionKey.CAN_SEND_INTERNAL_RECORD_TO_RO,
		applicationKey: EApplicationKey.RECORD,
		name: {
			am: "ውስጥ መዝገብ ማስተላለፍ ይችላል",
			en: "Can Dispatch Internal Record",
		},
	},
	{
		id: "68d62ee1-5cc8-8327-8406-0bfb27777b42",
		key: EPermissionKey.CAN_MANAGE_RECORD_TAG,
		applicationKey: EApplicationKey.RECORD,
		name: {
			am: "መዝገብ መለያ መቆጣጠር ይችላል",
			en: "Can Manage Record Tag",
		},
	},
	{
		id: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
		key: EPermissionKey.CAN_MANAGE_RECORD_SEQUENCE,
		applicationKey: EApplicationKey.RECORD,
		name: {
			am: "የመዝገብ ቁጥር ተራ መቆጣጠር ይችላል",
			en: "Can Manage Record Sequence",
		},
	},
	{
		id: "cd4738ae-03d3-40ce-a551-4d1b285ae4bd",
		key: EPermissionKey.CAN_MANAGE_RECORD_FORWARD_ROUTE,
		applicationKey: EApplicationKey.RECORD,
		name: {
			am: "የመዝገብ ማስተላለፊያ መንገድ መቆጣጠር ይችላል",
			en: "Can Manage Record Forward Route",
		},
	},
	{
		id: "97d269a5-aba1-485c-8ef6-5c83f4d9784d",
		key: EPermissionKey.CAN_VIEW_PARENT_POSITION_RECORD,
		applicationKey: EApplicationKey.RECORD,
		name: {
			am: "የአለቃ የቦታ መዝገብን ማየት ይችላል",
			en: "Can View Parent Position Record",
		},
	},
	{
		id: "68f1017f-4c60-8322-984d-e4317986e641",
		key: EPermissionKey.CAN_MANAGE_USERS_ACCOUNT_CONFIGURATION,
		applicationKey: EApplicationKey.RECORD,
		name: {
			am: "የተጠቃሚ መለያ አዋቂነት መቆጣጠር ይችላል",
			en: "Can Manage Users Account Configuration",
		},
	},
	{
		id: "019ac063-a537-71ab-8718-6791052d4f76",
		key: EPermissionKey.CAN_INITIATE_PLAN,
		applicationKey: EApplicationKey.PERFORMANCE,
		name: {
			am: "ዕቅድ መጀመር ይችላል",
			en: "Can Initiate Plan",
		},
	},
	{
		id: "69694936-8b54-8330-b176-16ffc98c33a7",
		key: EPermissionKey.CAN_VIEW_ALL_USERS,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "ሁሉንም ተጠቃሚዎች ማየት ይችላል",
			en: "Can View All Users",
		},
	},
	{
		id: "69694936-8b54-8330-b176-16ffc98c33a8",
		key: EPermissionKey.CAN_RETURN_APPROVED_RECORDS_TO_INITIATOR,
		applicationKey: EApplicationKey.RECORD,
		name: {
			am: "የጸደቁ መዝገቦችን ወደ አስጀማሪ መመለስ ይችላል",
			en: "Can Return Approved Records To Initiator",
		},
	},
	{
		id: "0193e1a0-0001-7000-8000-000000000001",
		key: EPermissionKey.CREATE_ORGANIZATION_SETTING,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "የመስሪያ ቤት ቅንብር መፍጠር ይችላል",
			en: "Can Create Organization Setting",
		},
	},
	{
		id: "0193e1a0-0001-7000-8000-000000000002",
		key: EPermissionKey.UPDATE_ORGANIZATION_SETTING,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "የመስሪያ ቤት ቅንብር ማዘመን ይችላል",
			en: "Can Update Organization Setting",
		},
	},
	{
		id: "0193e1a0-0001-7000-8000-000000000003",
		key: EPermissionKey.DELETE_ORGANIZATION_SETTING,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "የመስሪያ ቤት ቅንብር መሰረዝ ይችላል",
			en: "Can Delete Organization Setting",
		},
	},
	{
		id: "0193e1a0-0001-7000-8000-000000000004",
		key: EPermissionKey.VIEW_ORGANIZATION_SETTING,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "የመስሪያ ቤት ቅንብር ማየት ይችላል",
			en: "Can View Organization Setting",
		},
	},
	{
		id: "0193e1a0-0001-7000-8000-000000000005",
		key: EPermissionKey.MANAGE_ORGANIZATION_SETTING_FILES,
		applicationKey: EApplicationKey.IAM,
		name: {
			am: "የመስሪያ ቤት ቅንብር ፋይሎችን መቆጣጠር ይችላል",
			en: "Can Manage Organization Setting Files",
		},
	},
	...seedIamRolePermissions,
	...seedPerformancePermissions,
	...seedRecordPermissions,
	...seedDmsPermissions,
	...seedChroniclePermissions,
];

export const seedApplications: Application[] = [
	{
		id: "019bcb17-5470-7604-8708-7ed04d842b41",
		key: EApplicationKey.IAM,
		name: {
			am: "የስማርት ኦፊስ ማንነት እና መዳረሻ አስተዳደር",
			en: "Smart Office Identity and Access Management",
		},
	},
	{
		id: "019bcb18-571a-715e-9096-2689c7b31da9",
		key: EApplicationKey.BOOKING,
		name: {
			am: "የስማርት ኦፊስ የስብሰባ አዳራሽ ማስያዣ",
			en: "Booking Service",
		},
	},
	{
		id: "019bcb18-70ca-7311-8a9b-d7667752ea50",
		key: EApplicationKey.BOT,
		name: {
			am: "ስማርት ኦፊስ ቦት",
			en: "Smart Office Bot",
		},
	},
	{
		id: "019bcb18-95d7-7506-b6c4-831d8645135f",
		key: EApplicationKey.CHRONICLE,
		name: {
			am: "ስማርት ኦፊስ ክሮኒክል",
			en: "Smart Office Chronicle",
		},
	},
	{
		id: "019bcb18-b432-73fb-b697-975d33726400",
		key: EApplicationKey.DMS,
		name: {
			am: "የስማርት ኦፊስ ሰነድ አስተዳደር ሥርዓት",
			en: "Smart Office Document Management System",
		},
	},
	{
		id: "019bcb18-c9e9-7658-bcaf-1c7723299ebb",
		key: EApplicationKey.METABASE,
		name: {
			am: "የስማርት ኦፊስ ሜታቤዝ ዳሽቦርድ",
			en: "Smart Office Metabase Dashboard",
		},
	},
	{
		id: "019bcb18-e388-700d-afd5-96294d6d1c42",
		key: EApplicationKey.PERFORMANCE,
		name: {
			am: "የስማርት ኦፊስ የሥራ አፈጻጸም መከታተያ",
			en: "Smart Office Performance Management",
		},
	},
	{
		id: "019bcb18-f903-7257-a234-164992b7ae18",
		key: EApplicationKey.RECORD,
		name: {
			am: "የስማርት ኦፊስ የደብዳቤና መዝገብ አስተዳደር",
			en: "Smart Office Record Management",
		},
	},
];

export const seedPositionTypes: Partial<PositionType>[] = [
	{
		id: "457a3659-ed96-456a-a6a1-2881226a86ec",
		key: EPositionTypeKey.EMPLOYEE,
		isSystem: true,
		name: {
			am: "ባለሙያ",
			en: "Employee",
		},
	},
	{
		id: "34a7f69c-3f30-47a0-81c3-fcfc3087e456",
		key: EPositionTypeKey.TEAM_LEADER,
		isSystem: true,
		name: {
			am: "ቡድን መሪ",
			en: "Team Leader",
		},
	},
	{
		id: "2cd9e3c5-bd41-48f3-a849-f497b18b2905",
		key: EPositionTypeKey.DIRECTOR,
		isSystem: true,
		name: {
			am: "ዳይሬክተር",
			en: "Director",
		},
	},
	{
		id: "3df714f0-cadf-48d4-a200-68cc2a2f20ee",
		key: EPositionTypeKey.INTERNAL_DIRECTOR,
		isSystem: true,
		name: {
			am: "የውስጥ ዳይሬክተር",
			en: "Internal Director",
		},
	},
	{
		id: "db310acf-7a78-40a3-83c7-9a9e9e6d1fc7",
		key: EPositionTypeKey.DEPUTY,
		isSystem: true,
		name: {
			am: "ዘርፍ ኃላፊ",
			en: "Deputy",
		},
	},
	{
		id: "61283a61-2f70-420b-9bc9-a528ebdb3e70",
		key: EPositionTypeKey.FINANCE,
		isSystem: true,
		name: {
			am: "የገንዘብ ቤት ሰራተኛ",
			en: "Finance Officer",
		},
	},
	{
		id: "6a4b58d1-4338-83ea-8cb2-7995ed942a0a",
		key: EPositionTypeKey.FINANCE_EXECUTIVE,
		isSystem: true,
		name: {
			am: "የገንዘብ ኃላፊ",
			en: "Finance Executive",
		},
	},
	{
		id: "1a4b4d40-e4fc-4f38-99a6-f81dc5fcff23",
		key: EPositionTypeKey.OFFICE_HEAD,
		isSystem: true,
		name: {
			am: "ቢሮ ኃላፊ",
			en: "Office Head",
		},
	},
	{
		id: "83bc6cd3-119e-4a41-917c-c763fb3fd013",
		key: EPositionTypeKey.RECORD_OFFICER,
		isSystem: true,
		name: {
			am: "መዝገብ ቤት",
			en: "Record Officer",
		},
	},
];

export const seedPositionTypeConfigurations: Partial<PositionTypeConfiguration>[] =
	seedPositionTypes.map((positionType) => ({
		positionTypeId: positionType.id,
		canReceiveRecord: true,
		canAssignRecord: true,
		timeframe: EPlanTimeframe.YEARLY,
	}));
