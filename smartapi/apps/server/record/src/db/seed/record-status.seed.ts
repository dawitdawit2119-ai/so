import { RecordStatus } from "@/so/entities/record/record/record-status.entity";
import {
	ERecordStatus,
	RecordStatusLabel,
} from "@/so/utils/enums/statuses/record-status.enum";

export const seedRecordStatus: Partial<RecordStatus>[] = [
	{
		status: ERecordStatus.DRAFT,
		key: RecordStatusLabel[ERecordStatus.DRAFT],
		name: {
			en: "Draft",
		},
		description: {
			en: "The record is in draft status.",
		},
	},
	{
		status: ERecordStatus.TEAM_SIGNATURE,
		key: RecordStatusLabel[ERecordStatus.TEAM_SIGNATURE],
		name: {
			en: "Team Signature",
		},
		description: {
			en: "The record is awaiting team signature.",
		},
	},
	{
		status: ERecordStatus.TEAM_REJECTED,
		key: RecordStatusLabel[ERecordStatus.TEAM_REJECTED],
		name: {
			en: "Team Rejected",
		},
		description: {
			en: "A member of the team has rejected from signing this record.",
		},
	},
	{
		status: ERecordStatus.SUBMITTED,
		key: RecordStatusLabel[ERecordStatus.SUBMITTED],
		name: {
			en: "Submitted",
		},
		description: {
			en: "The record has been submitted.",
		},
	},
	{
		status: ERecordStatus.APPROVED,
		key: RecordStatusLabel[ERecordStatus.APPROVED],
		name: {
			en: "Approved",
		},
		description: {
			en: "The record has been approved.",
		},
	},
	{
		status: ERecordStatus.ADJUSTMENT,
		key: RecordStatusLabel[ERecordStatus.ADJUSTMENT],
		name: {
			en: "Adjustment",
		},
		description: {
			en: "The record requires adjustments.",
		},
	},
	{
		status: ERecordStatus.RETURNED,
		key: RecordStatusLabel[ERecordStatus.RETURNED],
		name: {
			en: "Returned",
		},
		description: {
			en: "The record is returned from the RO.",
		},
	},
	{
		status: ERecordStatus.REJECTED,
		key: RecordStatusLabel[ERecordStatus.REJECTED],
		name: {
			en: "Rejected",
		},
		description: {
			en: "The record has been rejected.",
		},
	},
	{
		status: ERecordStatus.DISPATCHED,
		key: RecordStatusLabel[ERecordStatus.DISPATCHED],
		name: {
			en: "Dispatched",
		},
		description: {
			en: "The record has been dispatched.",
		},
	},
];
