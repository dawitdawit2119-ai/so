import { Between, LessThanOrEqual, MoreThanOrEqual } from "typeorm";

export function applyDateFilter(startDate: Date, endDate: Date) {
	if (startDate && endDate) {
		return Between(startDate, endDate);
	} else if (startDate) {
		return MoreThanOrEqual(startDate);
	} else if (endDate) {
		return LessThanOrEqual(endDate);
	}
}
