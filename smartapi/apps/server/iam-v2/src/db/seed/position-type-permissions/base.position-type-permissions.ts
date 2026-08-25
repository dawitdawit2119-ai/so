import type { PositionTypePermissionSeedInput } from "@tria-plc/iamapi-common";

export const basePositionTypePermissions: PositionTypePermissionSeedInput[] = [
	{
		positionTypeKey: "employee",
		permissionKeys: ["can:view:dms_reports"],
	},
	{
		positionTypeKey: "recordOfficer",
		permissionKeys: [
			"manage:organizationalSeal",
			"can:dispatchRecords",
			"can:manageSealAndSignature",
			"can:viewApprovalDetails",
			"upload:nonSmartOfficeRecord",
			"can:lockRecord",
			"can:view:dms_reports",
		],
	},
	{
		positionTypeKey: "deputy",
		permissionKeys: [
			"can:sendToRO",
			"can:sendExternalRecordToRo",
			"can:sendInternalRecordToRo",
			"can:dispatchInternalMemo",
			"can:approveRecords",
			"has:teether",
			"can:createRecord",
			"can:createSecureRecord",
			"can:createUrgentRecord",
			"can:view:dms_reports",
		],
	},
	{
		positionTypeKey: "officeHead",
		permissionKeys: [
			"can:sendToRO",
			"can:approveRecords",
			"has:teether",
			"can:createRecord",
			"can:createUrgentRecord",
			"can:sendExternalRecordToRo",
			"can:sendInternalRecordToRo",
			"can:dispatchInternalMemo",
			"can:createSecureRecord",
			"can:view:dms_reports",
		],
	},
	{
		positionTypeKey: "director",
		permissionKeys: [
			"can:sendToRO",
			"can:approveRecords",
			"has:teether",
			"can:createRecord",
			"can:createSecureRecord",
			"can:sendInternalRecordToRo",
			"can:dispatchInternalMemo",
			"can:view:dms_reports",
		],
	},
	{
		positionTypeKey: "internalDirector",
		permissionKeys: [
			"can:sendToRO",
			"can:approveRecords",
			"has:teether",
			"can:createRecord",
			"can:createSecureRecord",
			"can:dispatchInternalMemo",
			"can:view:dms_reports",
		],
	},
	{
		positionTypeKey: "finance",
		permissionKeys: ["can:createRecord", "can:view:dms_reports"],
	},
	{
		positionTypeKey: "financeExecutive",
		permissionKeys: [
			"can:sendToRO",
			"can:approveRecords",
			"has:teether",
			"can:createRecord",
			"can:createSecureRecord",
			"can:sendInternalRecordToRo",
			"can:dispatchInternalMemo",
			"can:view:dms_reports",
		],
	},
	{
		positionTypeKey: "teamLeader",
		permissionKeys: [
			"can:approveRecords",
			"has:teether",
			"can:createRecord",
			"can:view:dms_reports",
		],
	},
];
