import { Template } from "@/so/entities/record/template/template.entity";

export enum TemplateKey {
	LETTER = "letter",
}

export const templateSeed: Partial<Template>[] = [
	{
		id: "019c4794-ad6f-70f5-b173-7ab578a9abbd",
		code: TemplateKey.LETTER,
		name: {
			en: "Letter",
			am: "ደብዳቤ",
		},
		description: {
			en: "Letter template",
			am: "ደብዳቤ ዓይነት",
		},
	},
];
