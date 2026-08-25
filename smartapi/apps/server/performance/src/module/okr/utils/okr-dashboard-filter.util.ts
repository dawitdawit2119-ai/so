import { BadRequestException } from "@nestjs/common";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { OkrDashboardReportQueryDto } from "../dtos/request/okr-dashboard-report.dto";
import {
	OkrDashboardFilter,
	TOkrDashboardAppliedFilter,
} from "./types/okr-dashboard-report.type";
import { clampDashboardSummaryLimit } from "./okr-dashboard-summary-limit.util";

const timeframeFields = (query: OkrDashboardReportQueryDto) => ({
	timeframe: query.timeframe,
	year: query.year,
	month: query.month,
	week: query.week,
	quarter: query.quarter,
	monthFrom: query.monthFrom,
	monthTo: query.monthTo,
});

const assertPositionContext = (user: TCurrentUser) => {
	if (!user.employee?.position?.id) {
		throw new BadRequestException(
			"Current position context is required. Set x-current-position-id header.",
		);
	}
};

export const withoutTimeframeFilter = (
	filter: OkrDashboardFilter,
): OkrDashboardFilter => ({
	...filter,
	timeframe: undefined,
	year: undefined,
	month: undefined,
	week: undefined,
});

export const buildAppliedDashboardFilter = (
	filter: OkrDashboardFilter,
): TOkrDashboardAppliedFilter => ({
	planYearId: filter.planYearId,
	...(filter.contextPositionId
		? { contextPositionId: filter.contextPositionId }
		: {}),
	...(filter.positionId ? { positionId: filter.positionId } : {}),
	...(filter.parentPositionId
		? { parentPositionId: filter.parentPositionId }
		: {}),
	...(filter.employeePositionId
		? { employeePositionId: filter.employeePositionId }
		: {}),
	...(filter.employeeId ? { employeeId: filter.employeeId } : {}),
	...(filter.timeframe ? { timeframe: filter.timeframe } : {}),
	...(filter.year !== undefined ? { year: filter.year } : {}),
	...(filter.month !== undefined ? { month: filter.month } : {}),
	...(filter.week !== undefined ? { week: filter.week } : {}),
	...(filter.quarter !== undefined ? { quarter: filter.quarter } : {}),
	...(filter.monthFrom !== undefined ? { monthFrom: filter.monthFrom } : {}),
	...(filter.monthTo !== undefined ? { monthTo: filter.monthTo } : {}),
});

/**
 * Deputy / director goal dashboards.
 * Summary: scope to caller's position as parent ($3).
 * Drill-down: exact positionId ($2) + its subtree; parent omitted.
 */
export const buildGoalRoleDashboardFilter = (
	planYearId: string,
	query: OkrDashboardReportQueryDto,
	user: TCurrentUser,
): OkrDashboardFilter => {
	if (!query.positionId) {
		assertPositionContext(user);
	}
	return {
		planYearId,
		contextPositionId: user.employee.position.id,
		positionId: query.positionId,
		parentPositionId: query.positionId ? undefined : user.employee.position.id,
		employeePositionId: query.employeePositionId,
		summaryListLimit: clampDashboardSummaryLimit(query.limit),
		...timeframeFields(query),
	};
};

/**
 * Team-lead detail-task dashboard.
 * Summary: caller's team ($4) + optional filters.
 * Employee drill-down: keep parent team scope, filter tasks via employeeId ($5).
 */
export const buildTeamLeadDashboardFilter = (
	planYearId: string,
	query: OkrDashboardReportQueryDto,
	user: TCurrentUser,
): OkrDashboardFilter => {
	if (!query.positionId) {
		assertPositionContext(user);
	}
	return {
		planYearId,
		contextPositionId: user.employee.position.id,
		positionId: query.positionId,
		parentPositionId: query.positionId ? undefined : user.employee.position.id,
		employeePositionId: query.employeePositionId,
		employeeId: query.employeeId,
		...timeframeFields(query),
	};
};

/** Personal employee dashboard — always scoped to the caller's position + assignment. */
export const buildEmployeeDashboardFilter = (
	planYearId: string,
	query: OkrDashboardReportQueryDto,
	user: TCurrentUser,
): OkrDashboardFilter => {
	assertPositionContext(user);
	return {
		planYearId,
		contextPositionId: user.employee.position.id,
		positionId: query.positionId ?? user.employee.position.id,
		employeePositionId:
			query.employeePositionId ?? user.employee.position.employeePositionId,
		...timeframeFields(query),
	};
};
