import { Permission } from "@/so/entities/iam/user/permission.entity";
import { EDmsPermissionKey } from "@/so/utils/enums/dms/dms.permission.enum";
import { EApplicationKey } from "@/so/utils/enums/seed.enum";

export const seedDmsPermissions: Permission[] = [
	{
		id: "029b5993-0000-0000-0000-000000000001",
		key: EDmsPermissionKey.CREATE_RETENTION_POLICY,
		name: { en: "Create Retention Policy", am: "የማስታወሻ ፖሊሲ ፍጠር" },
		applicationKey: EApplicationKey.DMS,
	},
	{
		id: "029b5993-0000-0000-0000-000000000002",
		key: EDmsPermissionKey.UPDATE_RETENTION_POLICY,
		name: { en: "Update Retention Policy", am: "የማስታወሻ ፖሊሲ አዘምን" },
		applicationKey: EApplicationKey.DMS,
	},
	{
		id: "029b5993-0000-0000-0000-000000000003",
		key: EDmsPermissionKey.DELETE_RETENTION_POLICY,
		name: { en: "Delete Retention Policy", am: "የማስታወሻ ፖሊሲ አጥፋ" },
		applicationKey: EApplicationKey.DMS,
	},
	{
		id: "029b5993-0000-0000-0000-000000000004",
		key: EDmsPermissionKey.CREATE_ORGANIZATION_SIZE_LIMIT,
		name: { en: "Create Organization Size Limit", am: "የድርጅት መጠን አገዳዳሪ ፍጠር" },
		applicationKey: EApplicationKey.DMS,
	},
	{
		id: "029b5993-0000-0000-0000-000000000005",
		key: EDmsPermissionKey.UPDATE_ORGANIZATION_SIZE_LIMIT,
		name: { en: "Update Organization Size Limit", am: "የድርጅት መጠን አገዳዳሪ አዘምን" },
		applicationKey: EApplicationKey.DMS,
	},
	{
		id: "029b5993-0000-0000-0000-000000000006",
		key: EDmsPermissionKey.DELETE_ORGANIZATION_SIZE_LIMIT,
		name: { en: "Delete Organization Size Limit", am: "የድርጅት መጠን አገዳዳሪ አጥፋ" },
		applicationKey: EApplicationKey.DMS,
	},
	{
		id: "029b5993-0000-0000-0000-000000000007",
		key: EDmsPermissionKey.CREATE_UNIT_SIZE_LIMIT,
		name: { en: "Create Unit Size Limit", am: "የክፍል መጠን አገዳዳሪ ፍጠር" },
		applicationKey: EApplicationKey.DMS,
	},
	{
		id: "029b5993-0000-0000-0000-000000000008",
		key: EDmsPermissionKey.UPDATE_UNIT_SIZE_LIMIT,
		name: { en: "Update Unit Size Limit", am: "የክፍል መጠን አገዳዳሪ አዘምን" },
		applicationKey: EApplicationKey.DMS,
	},
	{
		id: "029b5993-0000-0000-0000-000000000009",
		key: EDmsPermissionKey.DELETE_UNIT_SIZE_LIMIT,
		name: { en: "Delete Unit Size Limit", am: "የክፍል መጠን አገዳዳሪ አጥፋ" },
		applicationKey: EApplicationKey.DMS,
	},
	{
		id: "029b5993-0000-0000-0000-000000000010",
		key: EDmsPermissionKey.CREATE_POSITION_SIZE_LIMIT,
		name: { en: "Create Position Size Limit", am: "የቦታ መጠን አገዳዳሪ ፍጠር" },
		applicationKey: EApplicationKey.DMS,
	},
	{
		id: "029b5993-0000-0000-0000-000000000011",
		key: EDmsPermissionKey.UPDATE_POSITION_SIZE_LIMIT,
		name: { en: "Update Position Size Limit", am: "የቦታ መጠን አገዳዳሪ አዘምን" },
		applicationKey: EApplicationKey.DMS,
	},
	{
		id: "029b5993-0000-0000-0000-000000000012",
		key: EDmsPermissionKey.DELETE_POSITION_SIZE_LIMIT,
		name: {
			en: "Delete Position Size Limit",
			am: "የቦታ መጠን አገዳዳሪ አጥፋ",
		},
		applicationKey: EApplicationKey.DMS,
	},
	{
		id: "029b5993-0000-0000-0000-000000000013",
		key: EDmsPermissionKey.CREATE_EMPLOYEE_POSITION_SIZE_LIMIT,
		name: {
			en: "Create Employee Position Size Limit",
			am: "የሰራተኛ ቦታ መጠን አገዳዳሪ ፍጠር",
		},
		applicationKey: EApplicationKey.DMS,
	},
	{
		id: "029b5993-0000-0000-0000-000000000014",
		key: EDmsPermissionKey.UPDATE_EMPLOYEE_POSITION_SIZE_LIMIT,
		name: {
			en: "Update Employee Position Size Limit",
			am: "የሰራተኛ ቦታ መጠን አገዳዳሪ አዘምን",
		},
		applicationKey: EApplicationKey.DMS,
	},
	{
		id: "029b5993-0000-0000-0000-000000000015",
		key: EDmsPermissionKey.DELETE_EMPLOYEE_POSITION_SIZE_LIMIT,
		name: {
			en: "Delete Employee Position Size Limit",
			am: "የሰራተኛ ቦታ መጠን አገዳዳሪ አጥፋ",
		},
		applicationKey: EApplicationKey.DMS,
	},
	{
		id: "029b5993-0000-0000-0000-000000000016",
		key: EDmsPermissionKey.CREATE_USER_SIZE_LIMIT,
		name: { en: "Create User Size Limit", am: "የተጠቃሚ መጠን አገዳዳሪ ፍጠር" },
		applicationKey: EApplicationKey.DMS,
	},
	{
		id: "029b5993-0000-0000-0000-000000000017",
		key: EDmsPermissionKey.UPDATE_USER_SIZE_LIMIT,
		name: { en: "Update User Size Limit", am: "የተጠቃሚ መጠን አገዳዳሪ አዘምን" },
		applicationKey: EApplicationKey.DMS,
	},
	{
		id: "029b5993-0000-0000-0000-000000000018",
		key: EDmsPermissionKey.DELETE_USER_SIZE_LIMIT,
		name: { en: "Delete User Size Limit", am: "የተጠቃሚ መጠን አገዳዳሪ አጥፋ" },
		applicationKey: EApplicationKey.DMS,
	},
	{
		id: "029b5993-0000-0000-0000-000000000019",
		key: EDmsPermissionKey.CAN_VIEW_DMS_REPORTS,
		name: { en: "Can View DMS Reports", am: "የDMS ሪፖርቶችን ማየት ይችላሉ" },
		applicationKey: EApplicationKey.DMS,
	},
	{
		id: "029b5993-0000-0000-0000-000000000020",
		key: EDmsPermissionKey.CREATE_DOCUMENT_TEMPLATE,
		name: { en: "Create Document Template", am: "የዶክመንት ቴምፕሌት ፍጠር" },
		applicationKey: EApplicationKey.DMS,
	},
	{
		id: "029b5993-0000-0000-0000-000000000021",
		key: EDmsPermissionKey.UPDATE_DOCUMENT_TEMPLATE,
		name: { en: "Update Document Template", am: "የዶክመንት ቴምፕሌት አዘምን" },
		applicationKey: EApplicationKey.DMS,
	},
	{
		id: "029b5993-0000-0000-0000-000000000022",
		key: EDmsPermissionKey.DELETE_DOCUMENT_TEMPLATE,
		name: { en: "Delete Document Template", am: "የዶክመንት ቴምፕሌት አጥፋ" },
		applicationKey: EApplicationKey.DMS,
	},
];
