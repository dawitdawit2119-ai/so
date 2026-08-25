export enum EPlanType {
	NUMBER = "number",
	PERCENT = "percent",
}

export enum EPlanFor {
	SELF = "self",
	TEAM = "team",
	POSITION = "position",
}

export enum EPlanStatus {
	DRAFT = "draft",
	SENT = "sent",
	ACCEPTED = "accepted",
	REJECTED = "rejected",
}

export enum EPlanTimeframe {
	YEARLY = "yearly",
	QUARTERLY = "quarterly",
	MONTHLY = "monthly",
	WEEKLY = "weekly",
	DAILY = "daily",
}

export const TIMEFRAME_RANK: Record<EPlanTimeframe, number> = {
	[EPlanTimeframe.YEARLY]: 1,
	[EPlanTimeframe.QUARTERLY]: 2,
	[EPlanTimeframe.MONTHLY]: 3,
	[EPlanTimeframe.WEEKLY]: 4,
	[EPlanTimeframe.DAILY]: 5,
};
