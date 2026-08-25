import { RecordType } from "@/so/entities/record/record/record-type.entity";
import { ERecordType } from "@/so/utils/enums/statuses/record-type.enum";

export const recordTypeSeed: Partial<RecordType>[] = [
	{
		key: ERecordType.EXTERNAL,
		name: {
			en: "External Letter",
			am: "የዉጪ ደብዳቤ",
		},
		description: {
			en: "External record type",
			am: "ወጪ ደብዳቤ ዓይነት",
		},
	},
	{
		key: ERecordType.INTERNAL,
		name: {
			en: "Internal Letter",
			am: "የዉስጥ ደብዳቤ",
		},
		description: {
			en: "Internal record type",
			am: "ውስጣዊ ደብዳቤ ዓይነት",
		},
	},
	{
		key: ERecordType.INTERNAL_MEMO,
		name: {
			en: "Internal Memo",
			am: "የዉስጥ ማስታወሻ",
		},
		description: {
			en: "Internal memo record type",
			am: "ውስጣዊ መልእክት ደብዳቤ ዓይነት",
		},
	},
	{
		key: ERecordType.BRANCH,
		name: {
			en: "Branch",
			am: "ቅርንጫፍ",
		},
		description: {
			en: "Branch record type",
			am: "ቅርንጫፍ ደብዳቤ ዓይነት",
		},
	},
	{
		key: ERecordType.BANK,
		name: {
			en: "Bank",
			am: "ባንክ",
		},
		description: {
			en: "Bank record type",
			am: "የባንክ ደብዳቤ ዓይነት",
		},
	},
	{
		key: ERecordType.NON_SMART_USER,
		name: {
			en: "Non Smart Office User",
			am: "የስማርት ቢሮ ተጠቃሊ ያይደለ",
		},
		description: {
			en: "Non Smart Office User type",
			am: "የስማርት ቢሮ ተጠቃሊ ያይደለ",
		},
	},
	{
		key: ERecordType.EXTERNAL_NON_SMART_USER,
		name: {
			en: "External Non-Smart Office User",
			am: "የውጭ ያልስማርት ቢሮ ተጠቃሚ",
		},
		description: {
			en: "Represents a user who is not part of the Smart Office system",
			am: "ከስማርት ቢሮ ስርዓት ውጭ ያለ ተጠቃሚን የሚወክል",
		},
	},
	{
		key: ERecordType.DIRECT,
		name: {
			en: "Direct",
			am: "ቀጥታ",
		},
		description: {
			en: "Direct record type",
			am: "ቀጥታ ደብዳቤ ዓይነት",
		},
	},
];
