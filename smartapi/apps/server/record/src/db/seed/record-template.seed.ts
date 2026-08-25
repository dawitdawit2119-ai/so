import { RecordTemplate } from "@/so/entities/record/record/record-template.entity";
import { EDefaultRecordTemplateKey } from "@/so/utils/enums/statuses/record-template.enum";

export const recordTemplateSeed: Partial<RecordTemplate>[] = [
	{
		key: EDefaultRecordTemplateKey.DELEGATION,
		locale: "am",
		name: {
			en: "Delegation",
			am: "ውክልና",
		},
	},
	{
		key: EDefaultRecordTemplateKey.DELEGATION,
		locale: "en",
		name: {
			en: "Delegation",
			am: "ውክልና",
		},
	},
];
