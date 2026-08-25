import type { PermissionSeedInput } from "@tria-plc/iamapi-common";

export const recordPermissions: PermissionSeedInput[] = [
	{
		id: "019c4288-2daa-751c-b083-61abfca2f2ab",
		key: "can:view:resource",
		applicationKey: "record",
		name: { am: "ክምችት መመልከት", en: "View Resource" },
	},
	{
		id: "019c4288-2daa-751c-b083-61abfca2f2ac",
		key: "can:create:resource",
		applicationKey: "record",
		name: { am: "ክምችት መፍጠር", en: "Create Resource" },
	},
	{
		id: "019c4288-2daa-751c-b083-61abfca2f2ad",
		key: "can:update:resource",
		applicationKey: "record",
		name: { am: "ክምችት ማሻሻል", en: "Update Resource" },
	},
	{
		id: "019c4288-2daa-751c-b083-61abfca2f2ae",
		key: "can:delete:resource",
		applicationKey: "record",
		name: { am: "ክምችት ማጥፋት", en: "Delete Resource" },
	},
	{
		id: "019c428c-cfae-73fd-8ffb-26065610470f",
		key: "can:view:resource_type",
		applicationKey: "record",
		name: { am: "ክምችት አይነት መመልከት", en: "View Resource Type" },
	},
	{
		id: "019c4288-2daa-751c-b083-61abfca2f2af",
		key: "can:create:resource_type",
		applicationKey: "record",
		name: { am: "ክምችት አይነት መፍጠር", en: "Create Resource Type" },
	},
	{
		id: "019c4288-2daa-751c-b083-61abfca2f2b0",
		key: "can:update:resource_type",
		applicationKey: "record",
		name: { am: "ክምችት አይነት ማሻሻል", en: "Update Resource Type" },
	},
	{
		id: "019c4288-2daa-751c-b083-61abfca2f2b1",
		key: "can:delete:resource_type",
		applicationKey: "record",
		name: { am: "ክምችት አይነት ማጥፋት", en: "Delete Resource Type" },
	},
	{
		id: "019c428e-de76-7649-9604-cfec956d1612",
		key: "can:view:template",
		applicationKey: "record",
		name: { am: "ቴምፕሌት መመልከት", en: "View Template" },
	},
	{
		id: "019c4288-2daa-751c-b083-61abfca2f2b2",
		key: "can:create:template",
		applicationKey: "record",
		name: { am: "ቴምፕሌት መፍጠር", en: "Create Template" },
	},
	{
		id: "019c4288-2daa-751c-b083-61abfca2f2b3",
		key: "can:update:template",
		applicationKey: "record",
		name: { am: "ቴምፕሌት ማሻሻል", en: "Update Template" },
	},
	{
		id: "019c4288-2daa-751c-b083-61abfca2f2b4",
		key: "can:delete:template",
		applicationKey: "record",
		name: { am: "ቴምፕሌት ማጥፋት", en: "Delete Template" },
	},
	{
		id: "019c428f-5e11-74ca-9732-f3224a9da20d",
		key: "can:view:template_setting",
		applicationKey: "record",
		name: { am: "የመዝገብ ቴምፕሌት ቅንብር መመልከት", en: "View Record Template Setting" },
	},
	{
		id: "019c4288-2daa-751c-b083-61abfca2f2b5",
		key: "can:create:template_setting",
		applicationKey: "record",
		name: { am: "የመዝገብ ቴምፕሌት ቅንብር መፍጠር", en: "Create Record Template Setting" },
	},
	{
		id: "019c4288-2daa-751c-b083-61abfca2f2b6",
		key: "can:update:template_setting",
		applicationKey: "record",
		name: { am: "የመዝገብ ቴምፕሌት ቅንብር ማሻሻል", en: "Update Record Template Setting" },
	},
	{
		id: "019c4288-2daa-751c-b083-61abfca2f2b7",
		key: "can:delete:template_setting",
		applicationKey: "record",
		name: { am: "የመዝገብ ቴምፕሌት ቅንብር ማጥፋት", en: "Delete Record Template Setting" },
	},
	{
		id: "019c4288-2daa-751c-b083-61abfca2f2b8",
		key: "can:viewAllRecords",
		applicationKey: "record",
		name: { am: "ሁሉንም መዝገቦች ማየት ይችላል", en: "Can View All Records" },
	},
];
