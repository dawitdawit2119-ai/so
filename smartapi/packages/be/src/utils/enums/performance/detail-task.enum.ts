export enum EDetailTaskMeasuredBy {
	NUMBER = "number",
	DAYS = "days",
}

export const LocalizedDetailTaskMeasuredBy = {
	[EDetailTaskMeasuredBy.NUMBER]: {
		en: "Number",
		am: "ቁጥር",
	},
	[EDetailTaskMeasuredBy.DAYS]: {
		en: "Days",
		am: "ቀን",
	},
};
