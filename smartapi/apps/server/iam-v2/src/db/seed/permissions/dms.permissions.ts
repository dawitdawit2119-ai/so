import type { PermissionSeedInput } from "@tria-plc/iamapi-common";

export const dmsPermissions: PermissionSeedInput[] = [
	{
		id: "029b5993-0000-0000-0000-000000000001",
		key: "can:create:retention_policy",
		applicationKey: "dms",
		name: { en: "Create Retention Policy", am: "የማስታወሻ ፖሊሲ ፍጠር" },
	},
	{
		id: "029b5993-0000-0000-0000-000000000002",
		key: "can:update:retention_policy",
		applicationKey: "dms",
		name: { en: "Update Retention Policy", am: "የማስታወሻ ፖሊሲ አዘምን" },
	},
	{
		id: "029b5993-0000-0000-0000-000000000003",
		key: "can:delete:retention_policy",
		applicationKey: "dms",
		name: { en: "Delete Retention Policy", am: "የማስታወሻ ፖሊሲ አጥፋ" },
	},
	{
		id: "029b5993-0000-0000-0000-000000000004",
		key: "can:create:organization_size_limit",
		applicationKey: "dms",
		name: { en: "Create Organization Size Limit", am: "የድርጅት መጠን አገዳዳሪ ፍጠር" },
	},
	{
		id: "029b5993-0000-0000-0000-000000000005",
		key: "can:update:organization_size_limit",
		applicationKey: "dms",
		name: { en: "Update Organization Size Limit", am: "የድርጅት መጠን አገዳዳሪ አዘምን" },
	},
	{
		id: "029b5993-0000-0000-0000-000000000006",
		key: "can:delete:organization_size_limit",
		applicationKey: "dms",
		name: { en: "Delete Organization Size Limit", am: "የድርጅት መጠን አገዳዳሪ አጥፋ" },
	},
	{
		id: "029b5993-0000-0000-0000-000000000007",
		key: "can:create:unit_size_limit",
		applicationKey: "dms",
		name: { en: "Create Unit Size Limit", am: "የክፍል መጠን አገዳዳሪ ፍጠር" },
	},
	{
		id: "029b5993-0000-0000-0000-000000000008",
		key: "can:update:unit_size_limit",
		applicationKey: "dms",
		name: { en: "Update Unit Size Limit", am: "የክፍል መጠን አገዳዳሪ አዘምን" },
	},
	{
		id: "029b5993-0000-0000-0000-000000000009",
		key: "can:delete:unit_size_limit",
		applicationKey: "dms",
		name: { en: "Delete Unit Size Limit", am: "የክፍል መጠን አገዳዳሪ አጥፋ" },
	},
	{
		id: "029b5993-0000-0000-0000-000000000010",
		key: "can:create:position_size_limit",
		applicationKey: "dms",
		name: { en: "Create Position Size Limit", am: "የቦታ መጠን አገዳዳሪ ፍጠር" },
	},
	{
		id: "029b5993-0000-0000-0000-000000000011",
		key: "can:update:position_size_limit",
		applicationKey: "dms",
		name: { en: "Update Position Size Limit", am: "የቦታ መጠን አገዳዳሪ አዘምን" },
	},
	{
		id: "029b5993-0000-0000-0000-000000000012",
		key: "can:delete:position_size_limit",
		applicationKey: "dms",
		name: { en: "Delete Position Size Limit", am: "የቦታ መጠን አገዳዳሪ አጥፋ" },
	},
	{
		id: "029b5993-0000-0000-0000-000000000013",
		key: "can:create:employee_position_size_limit",
		applicationKey: "dms",
		name: {
			en: "Create Employee Position Size Limit",
			am: "የሰራተኛ ቦታ መጠን አገዳዳሪ ፍጠር",
		},
	},
	{
		id: "029b5993-0000-0000-0000-000000000014",
		key: "can:update:employee_position_size_limit",
		applicationKey: "dms",
		name: {
			en: "Update Employee Position Size Limit",
			am: "የሰራተኛ ቦታ መጠን አገዳዳሪ አዘምን",
		},
	},
	{
		id: "029b5993-0000-0000-0000-000000000015",
		key: "can:delete:employee_position_size_limit",
		applicationKey: "dms",
		name: {
			en: "Delete Employee Position Size Limit",
			am: "የሰራተኛ ቦታ መጠን አገዳዳሪ አጥፋ",
		},
	},
	{
		id: "029b5993-0000-0000-0000-000000000016",
		key: "can:create:user_size_limit",
		applicationKey: "dms",
		name: { en: "Create User Size Limit", am: "የተጠቃሚ መጠን አገዳዳሪ ፍጠር" },
	},
	{
		id: "029b5993-0000-0000-0000-000000000017",
		key: "can:update:user_size_limit",
		applicationKey: "dms",
		name: { en: "Update User Size Limit", am: "የተጠቃሚ መጠን አገዳዳሪ አዘምን" },
	},
	{
		id: "029b5993-0000-0000-0000-000000000018",
		key: "can:delete:user_size_limit",
		applicationKey: "dms",
		name: { en: "Delete User Size Limit", am: "የተጠቃሚ መጠን አገዳዳሪ አጥፋ" },
	},
	{
		id: "029b5993-0000-0000-0000-000000000019",
		key: "can:view:dms_reports",
		applicationKey: "dms",
		name: { en: "Can View DMS Reports", am: "የDMS ሪፖርቶችን ማየት ይችላሉ" },
	},
	{
		id: "029b5993-0000-0000-0000-000000000020",
		key: "can:create:document_template",
		applicationKey: "dms",
		name: { en: "Create Document Template", am: "የዶክመንት ቴምፕሌት ፍጠር" },
	},
	{
		id: "029b5993-0000-0000-0000-000000000021",
		key: "can:update:document_template",
		applicationKey: "dms",
		name: { en: "Update Document Template", am: "የዶክመንት ቴምፕሌት አዘምን" },
	},
	{
		id: "029b5993-0000-0000-0000-000000000022",
		key: "can:delete:document_template",
		applicationKey: "dms",
		name: { en: "Delete Document Template", am: "የዶክመንት ቴምፕሌት አጥፋ" },
	},
];
