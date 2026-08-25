import type { PermissionSeedInput } from "@tria-plc/iamapi-common";

/** Cross-service permissions that live in IAM but are enforced by other services. */
export const basePermissions: PermissionSeedInput[] = [
	{
		id: "a9a7c0fa-e4fc-4c0e-b1c2-f74f9da40421",
		key: "create:organization",
		applicationKey: "iam",
		name: { am: "የመስሪያ ቤት መፍጠር", en: "Create Organization" },
	},
	{
		id: "c807691b-2693-4079-9dc5-1e080b67006c",
		key: "activate:organization",
		applicationKey: "iam",
		name: { am: "የመስሪያ ቤት አስተካክል", en: "Activate Organization" },
	},
	{
		id: "c4efdf24-956e-4310-bb49-46f2385450b3",
		key: "has:teether",
		applicationKey: "iam",
		name: { am: "ቲተር አለው", en: "Has Teether" },
	},
	{
		id: "b10a3a35-daab-45b7-80d7-c8312f088baa",
		key: "manage:organizationalSeal",
		applicationKey: "iam",
		name: { am: "የድርጅቱ ማኅተም መጠቀም ይችላል", en: "Can Manage Organizational Seal" },
	},
	{
		id: "2ae426c1-02a3-4c4d-bd93-dbfcbe6abb0e",
		key: "can:sendToRO",
		applicationKey: "record",
		name: { am: "ወደ  መላክ ይችላል", en: "Can Dispatch Records" },
	},
	{
		id: "e356e510-da06-40b5-aaa3-76558085fdd0",
		key: "can:dispatchRecords",
		applicationKey: "record",
		name: { am: "ደብዳቤ ማስተላለፍ ይችላል", en: "Can Dispatch Records" },
	},
	{
		id: "9a410b2e-0f9c-4e5a-bb16-2be8c75c1ac9",
		key: "can:approveRecords",
		applicationKey: "record",
		name: { am: "ደብዳቤ ማፅደቅ ይችላል", en: "Can Approve Records" },
	},
	{
		id: "d61c1cb2-b4f6-4b44-95e0-dfc4ff68a3b6",
		key: "can:manageSealAndSignature",
		applicationKey: "record",
		name: {
			am: "ማኅተምን እና ፊርማን መቆጣጠር ይችላል",
			en: "Can Manage Seal and Signature",
		},
	},
	{
		id: "7ef5a5bb-c75d-4a2b-975a-c1d4b8960138",
		key: "can:manageDelegation",
		applicationKey: "record",
		name: { am: "ተወካይነትን መቆጣጠር ይችላል", en: "Can Manage Delegation" },
	},
	{
		id: "c29e3f2a-cda5-4d7d-9b47-8a024b8f7198",
		key: "can:viewApprovalDetails",
		applicationKey: "record",
		name: { am: "የማፅደቂያ ዝርዝሮችን ማየት ይችላል", en: "Can View Approval Details" },
	},
	{
		id: "14f438c6-9295-44a0-a4f3-4ac9855efc37",
		key: "can:activateUser",
		applicationKey: "iam",
		name: { am: "ተጠቃሚዎችን መቆጣጠር ይችላል", en: "Can Activate/Deactivate User" },
	},
	{
		id: "7f4c8656-cdd8-4b8e-9b48-798372c23d85",
		key: "can:manageSettings",
		applicationKey: "iam",
		name: { am: "መቼት መቆጣጠር ይችላል", en: "Can Manage Settings" },
	},
	{
		id: "2cd9e3c5-bd41-48f3-a849-f497b18b2905",
		key: "manage:organizationAdmin",
		applicationKey: "iam",
		name: { am: "መቼት መቆጣጠር ይችላል", en: "Can Manage Settings" },
	},
	{
		id: "257d8c6e-ef30-4510-892f-d4a2ad4c814d",
		key: "manage:unitAdmin",
		applicationKey: "iam",
		name: { am: "የጽሕፈት ቤት መቼት መቆጣጠር ይችላል", en: "Can Manage Unit Settings" },
	},
	{
		id: "457a3659-ed96-456a-a6a1-2881226a86ec",
		key: "can:debarOrganization",
		applicationKey: "iam",
		name: { am: "መቼት መቆጣጠር ይችላል", en: "Can Manage Settings" },
	},
	{
		id: "ebd8cf49-243d-4887-b2c9-cbe61e86a17a",
		key: "can:uploadUserCSV",
		applicationKey: "iam",
		name: { am: "የሰራተኞችን መረጃ መጫን ይችላል", en: "Can Upload User CSV" },
	},
	{
		id: "d2f8b0c1-3e4a-4c5b-9f6d-7f8c9e1a2b3c",
		key: "can:seeMovementSlip",
		applicationKey: "record",
		name: { am: "እንቅስቃሴ ሰሌዳ መመልከት ይችላል", en: "Can See Movement Slip" },
	},
	{
		id: "6889a38e-aa3c-8001-b912-053f60345d05",
		key: "upload:nonSmartOfficeRecord",
		applicationKey: "record",
		name: {
			am: "የስማርት ቢሮ ተጠቃሚ ያልሆነ ደብዳቤ መጫን ይችላል",
			en: "Can Upload Non-Smart Office Record",
		},
	},
	{
		id: "1d5efce0-37f8-49cf-a991-a4cddb405045",
		key: "can:createSecureRecord",
		applicationKey: "record",
		name: { am: "የተጠበቀ ደብዳቤ መፍጠር ይችላል", en: "Can Create Secure Record" },
	},
	{
		id: "1d5efce0-37f8-49cf-a991-a4cddb405046",
		key: "can:lockRecord",
		applicationKey: "record",
		name: { am: "ደብዳቤ መቆለፍ ይችላል", en: "Can Lock Record" },
	},
	{
		id: "fceaa4c5-621f-45ce-b5a7-0ffc9e366fe1",
		key: "can:setUserRequirementDocument",
		applicationKey: "record",
		name: {
			am: "ተመዝጋቢዎች የሚያስገቡትን መረጃ መቆጣጠር ይችላል",
			en: "Can Set User Requirement Document",
		},
	},
	{
		id: "31a39f88-47c0-4322-80ef-f397a6791ff2",
		key: "can:approveNewUser",
		applicationKey: "iam",
		name: { am: "አዲስ ተመዝጋቢ ማፅደቅ ይችላል", en: "Can Approve New User" },
	},
	{
		id: "e7a8b9c0-d1e2-4f3a-8b5c-6d7e8f9a0b1c",
		key: "can:approveEmployeePositionChange",
		applicationKey: "iam",
		name: {
			am: "የቦታ ለውጥ ጥያቄ ማፅደቅ ይችላል",
			en: "Can Approve Employee Position Change",
		},
	},
	{
		id: "f8b9c0d1-e2f3-4a5b-9c6d-7e8f9a0b1c2d",
		key: "can:viewEmployeePositionChangeRequests",
		applicationKey: "iam",
		name: {
			am: "የቦታ ለውጥ ጥያቄዎችን ማየት ይችላል",
			en: "Can View Employee Position Change Requests",
		},
	},
	// Booking permissions
	{
		id: "7b32dd22-3114-401b-817a-56ab44d60599",
		key: "can:createResource",
		applicationKey: "booking",
		name: { am: "የሚከራሩ ንብረቶችን መፍጠር ይችላል", en: "Can Create Resource" },
	},
	{
		id: "db09304f-f78d-4d46-98c4-718ce8814608",
		key: "can:updateResource",
		applicationKey: "booking",
		name: { am: "የሚከራሩ ንብረቶችን ማዘመን ይችላል", en: "Can Update Resource" },
	},
	{
		id: "25279c94-1211-4ab0-9cd5-e87892ec4df4",
		key: "can:deleteResource",
		applicationKey: "booking",
		name: { am: "የሚከራሩ ንብረቶችን ማጥፋት ይችላል", en: "Can Delete Resource" },
	},
	{
		id: "630bb980-f764-4f2f-8371-28ebb6b742d3",
		key: "can:createDiscount",
		applicationKey: "booking",
		name: { am: "ቅናሻችን መፍጠር ይችላል", en: "Can Create Discount" },
	},
	{
		id: "4280bb11-3bf9-413d-bf35-05c53b2463f3",
		key: "can:updateDiscount",
		applicationKey: "booking",
		name: { am: "ቅናሻችን ማዘመን ይችላል", en: "Can Update Discount" },
	},
	{
		id: "7564b251-cdef-4372-851a-49c8072c4821",
		key: "can:deleteDiscount",
		applicationKey: "booking",
		name: { am: "ቅናሾችን ማጥፋት ይችላል", en: "Can Delete Discount" },
	},
	{
		id: "59611b81-bfdf-469a-b5dd-d27e7f0fc319",
		key: "can:viewDiscount",
		applicationKey: "booking",
		name: { am: "ቅናሾችን ማየት ይችላል", en: "Can View Discount" },
	},
	{
		id: "c2566286-248e-4cb4-923d-b113d6a5d4ba",
		key: "can:changeUsersProfile",
		applicationKey: "iam",
		name: { am: "ተጠቃሚዎች መግለጫ መቀየር ይችላል", en: "Can Change Users Profile" },
	},
	{
		id: "e79c8afb-3c33-4655-a7e7-86ce98023093",
		key: "can:manageCustomerComplaints",
		applicationKey: "record",
		name: {
			am: "ሁሉንም ደንበኞች ክስተቶች መመልከትና መንቀሳቀስ ይችላሉ",
			en: "Can view and manage all customer complaints",
		},
	},
	{
		id: "4052b7b8-e9f6-4bfe-9b93-eb59f9e4e576",
		key: "can:createEmployee",
		applicationKey: "iam",
		name: { am: "ሰራተኞችን መመደብ/መፍጠር ይችላሉ", en: "Can create employees" },
	},
	{
		id: "965ec76d-bbdb-47a1-a916-07c52f609fa7",
		key: "can:deactivateEmployee",
		applicationKey: "iam",
		name: { am: "ሰራተኞችን ማባረር ይችላሉ", en: "Can deactivate employees" },
	},
	{
		id: "019cbdc6-3d7a-73aa-ac57-51436dfa50e9",
		key: "can:activateEmployee",
		applicationKey: "iam",
		name: { am: "ሰራተኞችን መቀበል ይችላሉ", en: "Can activate employees" },
	},
	{
		id: "68bebc03-c1a8-832f-ae5a-b66553e6bcef",
		key: "can:exportUnitUsers",
		applicationKey: "iam",
		name: { am: "የተቀጣሪዎችን መረጃ ማውጣት ይችላሉ", en: "Can Export Unit Users" },
	},
	{
		id: "36d78980-6f8e-4e4e-b5d9-071794f0ad4b",
		key: "can:seeUnitsDashboard",
		applicationKey: "iam",
		name: { am: "የክፍሎች ዳሽቦርድ ማየት ይችላሉ", en: "Can See Units Dashboard" },
	},
	{
		id: "07f9916e-4277-4571-88f0-39398aec85ca",
		key: "can:searchRecords",
		applicationKey: "record",
		name: {
			am: "የሁሉንም መስሪያ ቤት ደብዳቤ ማየት ይችላል",
			en: "Can View All Organizaiton Users",
		},
	},
	{
		id: "c1d32f7f-bb96-4e08-9e9f-c5a0f371fd09",
		key: "can:createUrgentRecord",
		applicationKey: "record",
		name: { am: "የአስቸኳይ መዝገብ መፍጠር ይችላል", en: "Can Create Urgent Record" },
	},
	{
		id: "a83825b9-9806-4918-bc10-56226bbe41d4",
		key: "can:createRecord",
		applicationKey: "record",
		name: { am: "መዝገብ መፍጠር ይችላል", en: "Can Create Record" },
	},
	{
		id: "99a26679-86a2-4348-ba6e-dc1aa97ed87e",
		key: "can:sendExternalRecordToRo",
		applicationKey: "record",
		name: { am: "ውጪ መዝገብ ማስተላለፍ ይችላል", en: "Can Dispatch External Record" },
	},
	{
		id: "2150878b-3038-4978-be53-7a542902f95d",
		key: "can:dispatchInternalMemo",
		applicationKey: "record",
		name: { am: "ውስጥ ሚሞ ማስተላለፍ ይችላል", en: "Can Dispatch Internal Memo" },
	},
	{
		id: "2d9364d3-034a-43b9-b24b-691d73dbd98b",
		key: "can:sendInternalRecordToRo",
		applicationKey: "record",
		name: { am: "ውስጥ መዝገብ ማስተላለፍ ይችላል", en: "Can Dispatch Internal Record" },
	},
	{
		id: "68d62ee1-5cc8-8327-8406-0bfb27777b42",
		key: "can:manageRecordTag",
		applicationKey: "record",
		name: { am: "መዝገብ መለያ መቆጣጠር ይችላል", en: "Can Manage Record Tag" },
	},
	{
		id: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
		key: "can:manageRecordSequence",
		applicationKey: "record",
		name: { am: "የመዝገብ ቁጥር ተራ መቆጣጠር ይችላል", en: "Can Manage Record Sequence" },
	},
	{
		id: "cd4738ae-03d3-40ce-a551-4d1b285ae4bd",
		key: "can:manageRecordForwardRoute",
		applicationKey: "record",
		name: {
			am: "የመዝገብ ማስተላለፊያ መንገድ መቆጣጠር ይችላል",
			en: "Can Manage Record Forward Route",
		},
	},
	{
		id: "97d269a5-aba1-485c-8ef6-5c83f4d9784d",
		key: "can:viewParentPositionRecord",
		applicationKey: "record",
		name: {
			am: "የአለቃ የቦታ መዝገብን ማየት ይችላል",
			en: "Can View Parent Position Record",
		},
	},
	{
		id: "68f1017f-4c60-8322-984d-e4317986e641",
		key: "can:manageUsersAccountConfiguration",
		applicationKey: "record",
		name: {
			am: "የተጠቃሚ መለያ አዋቂነት መቆጣጠር ይችላል",
			en: "Can Manage Users Account Configuration",
		},
	},
	{
		id: "019ac063-a537-71ab-8718-6791052d4f76",
		key: "can:initiatePlan",
		applicationKey: "performance",
		name: { am: "ዕቅድ መጀመር ይችላል", en: "Can Initiate Plan" },
	},
	{
		id: "69694936-8b54-8330-b176-16ffc98c33a7",
		key: "can:viewAllUsers",
		applicationKey: "iam",
		name: { am: "ሁሉንም ተጠቃሚዎች ማየት ይችላል", en: "Can View All Users" },
	},
	{
		id: "69694936-8b54-8330-b176-16ffc98c33a8",
		key: "can:returnApprovedRecordsToInitiator",
		applicationKey: "record",
		name: {
			am: "የጸደቁ መዝገቦችን ወደ አስጀማሪ መመለስ ይችላል",
			en: "Can Return Approved Records To Initiator",
		},
	},
	// Organization Setting permissions
	{
		id: "0193e1a0-0001-7000-8000-000000000001",
		key: "can:create:organizationSetting",
		applicationKey: "iam",
		name: {
			am: "የመስሪያ ቤት ቅንብር መፍጠር ይችላል",
			en: "Can Create Organization Setting",
		},
	},
	{
		id: "0193e1a0-0001-7000-8000-000000000002",
		key: "can:update:organizationSetting",
		applicationKey: "iam",
		name: {
			am: "የመስሪያ ቤት ቅንብር ማዘመን ይችላል",
			en: "Can Update Organization Setting",
		},
	},
	{
		id: "0193e1a0-0001-7000-8000-000000000003",
		key: "can:delete:organizationSetting",
		applicationKey: "iam",
		name: {
			am: "የመስሪያ ቤት ቅንብር መሰረዝ ይችላል",
			en: "Can Delete Organization Setting",
		},
	},
	{
		id: "0193e1a0-0001-7000-8000-000000000004",
		key: "can:view:organizationSetting",
		applicationKey: "iam",
		name: { am: "የመስሪያ ቤት ቅንብር ማየት ይችላል", en: "Can View Organization Setting" },
	},
	{
		id: "0193e1a0-0001-7000-8000-000000000005",
		key: "can:manage:organizationSettingFiles",
		applicationKey: "iam",
		name: {
			am: "የመስሪያ ቤት ቅንብር ፋይሎችን መቆጣጠር ይችላል",
			en: "Can Manage Organization Setting Files",
		},
	},
];
