import { Tenant } from "@/so/entities/booking/tenant.entity";

export const seedAdwaTenant: Tenant[] = [
	{
		id: "e4ba6c7b-9a6e-4329-add8-b12af03bad84",
		key: "adwa-museum",
		name: {
			en: "Adwa Museum",
			am: "አድዋ ሙዚየም",
		},
		address: {
			location: {
				am: "አደስ አበባ",
				en: "Addis Ababa, Ethiopia",
			},
		},
		contactInfo: {
			email: "adwa@adwa.adwa",
			phone: "+251 911 111 111",
		},
	},
];
