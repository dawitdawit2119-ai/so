import { Permission } from "@/so/entities/iam/user/permission.entity";
import { ERecordPermissionKey } from "@/so/utils/enums/record/record.permission.enum";
import { ETemplatePermissionKey } from "@/so/utils/enums/record/template.permission.enum";
import { EApplicationKey } from "@/so/utils/enums/seed.enum";

export const seedRecordPermissions: Permission[] = [
	{
		id: "019c4288-2daa-751c-b083-61abfca2f2ab",
		key: ETemplatePermissionKey.VIEW_RESOURCE,
		applicationKey: EApplicationKey.RECORD,
		name: {
			am: "ክምችት መመልከት",
			en: "View Resource",
		},
	},
	{
		id: "019c4288-2daa-751c-b083-61abfca2f2ac",
		key: ETemplatePermissionKey.CREATE_RESOURCE,
		applicationKey: EApplicationKey.RECORD,
		name: {
			am: "ክምችት መፍጠር",
			en: "Create Resource",
		},
	},
	{
		id: "019c4288-2daa-751c-b083-61abfca2f2ad",
		key: ETemplatePermissionKey.UPDATE_RESOURCE,
		applicationKey: EApplicationKey.RECORD,
		name: {
			am: "ክምችት ማሻሻል",
			en: "Update Resource",
		},
	},
	{
		id: "019c4288-2daa-751c-b083-61abfca2f2ae",
		key: ETemplatePermissionKey.DELETE_RESOURCE,
		applicationKey: EApplicationKey.RECORD,
		name: {
			am: "ክምችት ማጥፋት",
			en: "Delete Resource",
		},
	},
	{
		id: "019c428c-cfae-73fd-8ffb-26065610470f",
		key: ETemplatePermissionKey.VIEW_RESOURCE_TYPE,
		applicationKey: EApplicationKey.RECORD,
		name: {
			am: "ክምችት አይነት መመልከት",
			en: "View Resource Type",
		},
	},
	{
		id: "019c4288-2daa-751c-b083-61abfca2f2af",
		key: ETemplatePermissionKey.CREATE_RESOURCE_TYPE,
		applicationKey: EApplicationKey.RECORD,
		name: {
			am: "ክምችት አይነት መፍጠር",
			en: "Create Resource Type",
		},
	},
	{
		id: "019c4288-2daa-751c-b083-61abfca2f2b0",
		key: ETemplatePermissionKey.UPDATE_RESOURCE_TYPE,
		applicationKey: EApplicationKey.RECORD,
		name: {
			am: "ክምችት አይነት ማሻሻል",
			en: "Update Resource Type",
		},
	},
	{
		id: "019c4288-2daa-751c-b083-61abfca2f2b1",
		key: ETemplatePermissionKey.DELETE_RESOURCE_TYPE,
		applicationKey: EApplicationKey.RECORD,
		name: {
			am: "ክምችት አይነት ማጥፋት",
			en: "Delete Resource Type",
		},
	},
	{
		id: "019c428e-de76-7649-9604-cfec956d1612",
		key: ETemplatePermissionKey.VIEW_TEMPLATE,
		applicationKey: EApplicationKey.RECORD,
		name: {
			am: "ቴምፕሌት መመልከት",
			en: "View Template",
		},
	},
	{
		id: "019c4288-2daa-751c-b083-61abfca2f2b2",
		key: ETemplatePermissionKey.CREATE_TEMPLATE,
		applicationKey: EApplicationKey.RECORD,
		name: {
			am: "ቴምፕሌት መፍጠር",
			en: "Create Template",
		},
	},
	{
		id: "019c4288-2daa-751c-b083-61abfca2f2b3",
		key: ETemplatePermissionKey.UPDATE_TEMPLATE,
		applicationKey: EApplicationKey.RECORD,
		name: {
			am: "ቴምፕሌት ማሻሻል",
			en: "Update Template",
		},
	},
	{
		id: "019c4288-2daa-751c-b083-61abfca2f2b4",
		key: ETemplatePermissionKey.DELETE_TEMPLATE,
		applicationKey: EApplicationKey.RECORD,
		name: {
			am: "ቴምፕሌት ማጥፋት",
			en: "Delete Template",
		},
	},
	{
		id: "019c428f-5e11-74ca-9732-f3224a9da20d",
		key: ETemplatePermissionKey.VIEW_TEMPLATE_SETTING,
		applicationKey: EApplicationKey.RECORD,
		name: {
			am: "የመዝገብ ቴምፕሌት ቅንብር መመልከት",
			en: "View Record Template Setting",
		},
	},
	{
		id: "019c4288-2daa-751c-b083-61abfca2f2b5",
		key: ETemplatePermissionKey.CREATE_TEMPLATE_SETTING,
		applicationKey: EApplicationKey.RECORD,
		name: {
			am: "የመዝገብ ቴምፕሌት ቅንብር መፍጠር",
			en: "Create Record Template Setting",
		},
	},
	{
		id: "019c4288-2daa-751c-b083-61abfca2f2b6",
		key: ETemplatePermissionKey.UPDATE_TEMPLATE_SETTING,
		applicationKey: EApplicationKey.RECORD,
		name: {
			am: "የመዝገብ ቴምፕሌት ቅንብር ማሻሻል",
			en: "Update Record Template Setting",
		},
	},
	{
		id: "019c4288-2daa-751c-b083-61abfca2f2b7",
		key: ETemplatePermissionKey.DELETE_TEMPLATE_SETTING,
		applicationKey: EApplicationKey.RECORD,
		name: {
			am: "የመዝገብ ቴምፕሌት ቅንብር ማጥፋት",
			en: "Delete Record Template Setting",
		},
	},
	{
		id: "019c4288-2daa-751c-b083-61abfca2f2b8",
		key: ERecordPermissionKey.CAN_VIEW_ALL_RECORDS,
		applicationKey: EApplicationKey.RECORD,
		name: {
			am: "ሁሉንም መዝገቦች ማየት ይችላል",
			en: "Can View All Records",
		},
	},
];
