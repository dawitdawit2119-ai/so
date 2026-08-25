import { RecordTag } from "@/so/entities/record/record/record-tag.entity";
import { EDefaultRecordTag } from "@/so/utils/enums/statuses/record-tag.enum";

export const recordTagSeed: Partial<RecordTag>[] = [
	{
		key: EDefaultRecordTag.URGENT,
		name: {
			en: "Urgent",
			am: "አስቸኳይ",
		},
	},
	{
		key: EDefaultRecordTag.DELEGATION,
		name: {
			en: "Delegation",
			am: "ተወካይነት",
		},
	},
	{
		key: EDefaultRecordTag.FINANCE,
		name: {
			en: "Finance",
			am: "ፋይናንስ",
		},
	},
	{
		key: EDefaultRecordTag.CONFIDENTIAL,
		name: {
			en: "Confidential",
			am: "ሚስጥራዊ",
		},
	},
	{
		key: EDefaultRecordTag.PERSONAL,
		name: {
			en: "Personal",
			am: "የግል",
		},
	},
	{
		key: EDefaultRecordTag.LEGAL,
		name: {
			en: "Legal",
			am: "ህጋዊ",
		},
	},
	{
		key: EDefaultRecordTag.HR,
		name: {
			en: "Human Resources",
			am: "ሰው ኃይል",
		},
	},
	{
		key: EDefaultRecordTag.IT,
		name: {
			en: "Information Technology",
			am: "ቴክኖሎጂ",
		},
	},
	{
		key: EDefaultRecordTag.MAINTENANCE,
		name: {
			en: "Maintenance",
			am: "ጥገና",
		},
	},
	{
		key: EDefaultRecordTag.PROCUREMENT,
		name: {
			en: "Procurement",
			am: "ግዥ",
		},
	},
];
