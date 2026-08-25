import { Expectation } from "@/so/entities/performance/okr/expectation.entity";
import { Achievement } from "@/so/entities/performance/okr/achievement.entity";
import { EPlanTimeframe } from "@/so/utils/enums/performance/plan.enum";
import {
	capContribution,
	getEffectiveContribution,
	getOverAchievedValueWithTransfer,
	getPerformanceMultiple,
	sumTransferAmounts,
} from "./achievement-validation.util";

export type TimeframeMetricValues = {
	weekly: number;
	monthly: number;
	quarterly: number;
	yearly: number;
};

export type TimeframeMetricResponseValues = {
	weekly: number | null;
	monthly: number | null;
	quarterly: number | null;
	yearly: number | null;
};

export const EMPTY_TIMEFRAME_METRICS: TimeframeMetricValues = {
	weekly: 0,
	monthly: 0,
	quarterly: 0,
	yearly: 0,
};

export const EMPTY_TIMEFRAME_RESPONSE_METRICS: TimeframeMetricResponseValues = {
	weekly: null,
	monthly: null,
	quarterly: null,
	yearly: null,
};

const ROLLUP_TIMEFRAMES = [
	EPlanTimeframe.WEEKLY,
	EPlanTimeframe.MONTHLY,
	EPlanTimeframe.QUARTERLY,
	EPlanTimeframe.YEARLY,
] as const;

export type ExpectationBranchContext = Map<string, Expectation[]>;
export type ExpectationBranchAchievementContext = Map<string, Achievement[]>;

function getLeafTransferSum(
	leaf: Expectation,
	achievementsByExpectationId?: ExpectationBranchAchievementContext,
): number {
	return sumTransferAmounts(achievementsByExpectationId?.get(leaf.id));
}

function getLeafEffectiveContribution(
	leaf: Expectation,
	achievementsByExpectationId?: ExpectationBranchAchievementContext,
): number {
	return getEffectiveContribution(
		leaf,
		getLeafTransferSum(leaf, achievementsByExpectationId),
	);
}

export function getBranchContextKey(
	expectation: Pick<
		Expectation,
		"detailTaskParticipantId" | "detailTaskId" | "year"
	>,
): string {
	return `${expectation.detailTaskParticipantId}:${expectation.detailTaskId}:${expectation.year}`;
}

export function getOverAchievedValue(
	expectation: Pick<Expectation, "currentValue" | "expectedValue">,
): number {
	return Math.max(
		0,
		(Number(expectation.currentValue) || 0) -
			(Number(expectation.expectedValue) || 0),
	);
}

export function getExpectationPerformance(
	expectation: Pick<Expectation, "currentValue" | "expectedValue">,
): number {
	const effectiveCurrent = capContribution(
		expectation.currentValue,
		expectation.expectedValue,
	);
	return getPerformanceMultiple(effectiveCurrent, expectation.expectedValue);
}

export function buildChildrenByParent(
	expectations: Expectation[],
): Map<string, Expectation[]> {
	const childrenByParent = new Map<string, Expectation[]>();
	for (const expectation of expectations) {
		if (!expectation.parentId) {
			continue;
		}
		const siblings = childrenByParent.get(expectation.parentId) ?? [];
		siblings.push(expectation);
		childrenByParent.set(expectation.parentId, siblings);
	}
	return childrenByParent;
}

export function isExpectationLeaf(
	expectation: Expectation,
	allExpectations: Expectation[],
): boolean {
	return !allExpectations.some((exp) => exp.parentId === expectation.id);
}

function getBranchIds(
	anchor: Expectation,
	byId: Map<string, Expectation>,
	childrenByParent: Map<string, Expectation[]>,
): Set<string> {
	const branchIds = new Set<string>();
	let current: Expectation | undefined = anchor;

	while (current) {
		branchIds.add(current.id);
		current = current.parentId ? byId.get(current.parentId) : undefined;
	}

	const queue = [anchor.id];
	while (queue.length > 0) {
		const id = queue.shift();
		if (!id) {
			continue;
		}
		for (const child of childrenByParent.get(id) ?? []) {
			if (!branchIds.has(child.id)) {
				branchIds.add(child.id);
				queue.push(child.id);
			}
		}
	}

	return branchIds;
}

export function findExpectationInBranch(
	allExpectations: Expectation[],
	anchor: Expectation,
	timeframe: EPlanTimeframe,
): Expectation | undefined {
	const byId = new Map(allExpectations.map((exp) => [exp.id, exp]));
	const childrenByParent = buildChildrenByParent(allExpectations);
	const branchIds = getBranchIds(anchor, byId, childrenByParent);
	const candidates = allExpectations.filter(
		(exp) => branchIds.has(exp.id) && exp.timeframe === timeframe,
	);

	if (!candidates.length) {
		return undefined;
	}

	if (candidates.length === 1) {
		return candidates[0];
	}

	let current: Expectation | undefined = anchor;
	while (current) {
		const match = candidates.find((candidate) => candidate.id === current?.id);
		if (match) {
			return match;
		}
		current = current.parentId ? byId.get(current.parentId) : undefined;
	}

	const queue = [anchor.id];
	const visited = new Set<string>([anchor.id]);
	while (queue.length > 0) {
		const id = queue.shift();
		if (!id) {
			continue;
		}
		for (const child of childrenByParent.get(id) ?? []) {
			if (visited.has(child.id)) {
				continue;
			}
			visited.add(child.id);
			const match = candidates.find((candidate) => candidate.id === child.id);
			if (match) {
				return match;
			}
			queue.push(child.id);
		}
	}

	return candidates[0];
}

function getSubtreeIds(
	rootId: string,
	branchIds: Set<string>,
	childrenByParent: Map<string, Expectation[]>,
): Set<string> {
	const subtreeIds = new Set<string>();
	const queue = [rootId];

	while (queue.length > 0) {
		const id = queue.shift();
		if (!id || !branchIds.has(id)) {
			continue;
		}

		subtreeIds.add(id);

		for (const child of childrenByParent.get(id) ?? []) {
			queue.push(child.id);
		}
	}

	return subtreeIds;
}

export function getLeavesInSubtree(
	root: Expectation,
	allExpectations: Expectation[],
	branchIds: Set<string>,
	childrenByParent: Map<string, Expectation[]>,
): Expectation[] {
	const subtreeIds = getSubtreeIds(root.id, branchIds, childrenByParent);

	return allExpectations.filter((expectation) => {
		if (!subtreeIds.has(expectation.id)) {
			return false;
		}

		const children = childrenByParent.get(expectation.id) ?? [];
		return !children.some((child) => subtreeIds.has(child.id));
	});
}

/** Only include periods that have ended on or before the anchor period (YTD). */
export function filterLeavesByAnchorPeriod(
	leaves: Expectation[],
	anchor: Expectation,
): Expectation[] {
	const anchorEnd = anchor.endDate ? new Date(anchor.endDate).getTime() : null;
	if (!anchorEnd) {
		return leaves;
	}

	return leaves.filter((leaf) => {
		if (!leaf.endDate) {
			return true;
		}
		return new Date(leaf.endDate).getTime() <= anchorEnd;
	});
}

export function getContainerCappedTotal(
	container: Expectation,
	allExpectations: Expectation[],
	anchor: Expectation,
	achievementsByExpectationId?: ExpectationBranchAchievementContext,
): number {
	const leaves = getContainerLeaves(container, allExpectations, anchor);

	return leaves.reduce(
		(sum, leaf) =>
			sum + getLeafEffectiveContribution(leaf, achievementsByExpectationId),
		0,
	);
}

function getContainerLeaves(
	container: Expectation,
	allExpectations: Expectation[],
	anchor: Expectation,
): Expectation[] {
	const childrenByParent = buildChildrenByParent(allExpectations);
	const allIds = new Set(allExpectations.map((expectation) => expectation.id));

	return filterLeavesByAnchorPeriod(
		getLeavesInSubtree(container, allExpectations, allIds, childrenByParent),
		anchor,
	);
}

export function getContainerRawTotal(
	container: Expectation,
	allExpectations: Expectation[],
	anchor: Expectation,
): number {
	const leaves = getContainerLeaves(container, allExpectations, anchor);

	return leaves.reduce(
		(sum, leaf) => sum + (Number(leaf.currentValue) || 0),
		0,
	);
}

/**
 * Container over-achievement: null until capped YTD total meets target, then raw
 * leaf total minus expected. Leaf expectations use raw current − expected.
 */
export function getContainerOverAchievement(
	container: Expectation,
	allExpectations: Expectation[],
	anchor: Expectation,
	achievementsByExpectationId?: ExpectationBranchAchievementContext,
): number {
	if (isExpectationLeaf(container, allExpectations)) {
		return getOverAchievedValueWithTransfer(
			container,
			getLeafTransferSum(container, achievementsByExpectationId),
		);
	}

	const leaves = getContainerLeaves(container, allExpectations, anchor);
	const effectiveTotal = leaves.reduce(
		(sum, leaf) =>
			sum + getLeafEffectiveContribution(leaf, achievementsByExpectationId),
		0,
	);
	const expected = Number(container.expectedValue) || 0;

	if (expected <= 0 || effectiveTotal < expected) {
		return 0;
	}

	const rawTotal = leaves.reduce(
		(sum, leaf) => sum + (Number(leaf.currentValue) || 0),
		0,
	);
	const transferTotal = leaves.reduce(
		(sum, leaf) => sum + getLeafTransferSum(leaf, achievementsByExpectationId),
		0,
	);

	return Math.max(0, rawTotal - expected - transferTotal);
}

const WEEKLY_AGGREGATION_CONTAINERS = [
	EPlanTimeframe.MONTHLY,
	EPlanTimeframe.QUARTERLY,
	EPlanTimeframe.YEARLY,
] as const;

/** Weekly leaves under the finest period container that applies to the anchor. */
function getWeekliesForAnchor(
	anchor: Expectation,
	allExpectations: Expectation[],
): Expectation[] {
	if (anchor.timeframe === EPlanTimeframe.WEEKLY) {
		return [anchor];
	}

	const childrenByParent = buildChildrenByParent(allExpectations);
	const allIds = new Set(allExpectations.map((expectation) => expectation.id));

	for (const timeframe of WEEKLY_AGGREGATION_CONTAINERS) {
		const container = findExpectationInBranch(
			allExpectations,
			anchor,
			timeframe,
		);
		if (!container) {
			continue;
		}

		const leaves = getLeavesInSubtree(
			container,
			allExpectations,
			allIds,
			childrenByParent,
		);
		const weeklies = leaves.filter(
			(leaf) => leaf.timeframe === EPlanTimeframe.WEEKLY,
		);
		if (!weeklies.length) {
			continue;
		}

		const elapsedWeeklies = filterLeavesByAnchorPeriod(weeklies, anchor);
		if (elapsedWeeklies.length > 0) {
			return elapsedWeeklies;
		}
	}

	const weekly = findExpectationInBranch(
		allExpectations,
		anchor,
		EPlanTimeframe.WEEKLY,
	);
	return weekly ? [weekly] : [];
}

function getWeeklyOverAchievement(
	anchor: Expectation,
	allExpectations: Expectation[],
	achievementsByExpectationId?: ExpectationBranchAchievementContext,
): number {
	if (anchor.timeframe === EPlanTimeframe.WEEKLY) {
		return getOverAchievedValueWithTransfer(
			anchor,
			getLeafTransferSum(anchor, achievementsByExpectationId),
		);
	}

	return getWeekliesForAnchor(anchor, allExpectations).reduce(
		(sum, weekly) =>
			sum +
			getOverAchievedValueWithTransfer(
				weekly,
				getLeafTransferSum(weekly, achievementsByExpectationId),
			),
		0,
	);
}

function getWeeklyPerformance(
	anchor: Expectation,
	allExpectations: Expectation[],
	achievementsByExpectationId?: ExpectationBranchAchievementContext,
): number {
	if (anchor.timeframe === EPlanTimeframe.WEEKLY) {
		return getExpectationPerformance(anchor);
	}

	const weeklies = getWeekliesForAnchor(anchor, allExpectations);
	if (!weeklies.length) {
		return 0;
	}

	const effectiveTotal = weeklies.reduce(
		(sum, weekly) =>
			sum + getLeafEffectiveContribution(weekly, achievementsByExpectationId),
		0,
	);
	const expectedTotal = weeklies.reduce(
		(sum, weekly) => sum + (Number(weekly.expectedValue) || 0),
		0,
	);
	return getPerformanceMultiple(effectiveTotal, expectedTotal);
}

function getOverAchievementForTimeframe(
	anchor: Expectation,
	timeframe: EPlanTimeframe,
	allExpectations: Expectation[],
	achievementsByExpectationId?: ExpectationBranchAchievementContext,
): number {
	const expectation = findExpectationInBranch(
		allExpectations,
		anchor,
		timeframe,
	);
	if (!expectation) {
		return 0;
	}

	if (timeframe === EPlanTimeframe.WEEKLY) {
		return getWeeklyOverAchievement(
			anchor,
			allExpectations,
			achievementsByExpectationId,
		);
	}

	return getContainerOverAchievement(
		expectation,
		allExpectations,
		anchor,
		achievementsByExpectationId,
	);
}

function getPerformanceForTimeframe(
	anchor: Expectation,
	timeframe: EPlanTimeframe,
	allExpectations: Expectation[],
	achievementsByExpectationId?: ExpectationBranchAchievementContext,
): number {
	const expectation = findExpectationInBranch(
		allExpectations,
		anchor,
		timeframe,
	);
	if (!expectation) {
		return 0;
	}

	if (timeframe === EPlanTimeframe.WEEKLY) {
		return getWeeklyPerformance(
			anchor,
			allExpectations,
			achievementsByExpectationId,
		);
	}

	if (isExpectationLeaf(expectation, allExpectations)) {
		return getExpectationPerformance(expectation);
	}

	const effectiveTotal = getContainerCappedTotal(
		expectation,
		allExpectations,
		anchor,
		achievementsByExpectationId,
	);
	return getPerformanceMultiple(effectiveTotal, expectation.expectedValue);
}

const TIMEFRAME_ORDER: (keyof TimeframeMetricValues)[] = [
	"yearly",
	"quarterly",
	"monthly",
	"weekly",
];

function buildTimeframeExistence(
	anchor: Expectation,
	allExpectations: Expectation[],
): Record<keyof TimeframeMetricValues, boolean> {
	return {
		yearly: Boolean(
			findExpectationInBranch(allExpectations, anchor, EPlanTimeframe.YEARLY),
		),
		quarterly: Boolean(
			findExpectationInBranch(
				allExpectations,
				anchor,
				EPlanTimeframe.QUARTERLY,
			),
		),
		monthly: Boolean(
			findExpectationInBranch(allExpectations, anchor, EPlanTimeframe.MONTHLY),
		),
		weekly: Boolean(
			findExpectationInBranch(allExpectations, anchor, EPlanTimeframe.WEEKLY),
		),
	};
}

type TimeframeImplicationResult = {
	metrics: TimeframeMetricValues;
	implied: Record<keyof TimeframeMetricValues, boolean>;
};

/**
 * Coarser → finer only when the finer timeframe does not exist in the branch.
 * Never copies into an existing finer slot that is still at 0 (not started).
 */
export function applyTimeframeMetricImplication(
	metrics: TimeframeMetricValues,
	existence: Record<keyof TimeframeMetricValues, boolean>,
): TimeframeImplicationResult {
	const result = { ...metrics };
	const implied: Record<keyof TimeframeMetricValues, boolean> = {
		yearly: false,
		quarterly: false,
		monthly: false,
		weekly: false,
	};

	for (let index = 1; index < TIMEFRAME_ORDER.length; index++) {
		const coarser = TIMEFRAME_ORDER[index - 1];
		const finer = TIMEFRAME_ORDER[index];

		if (result[coarser] > 0 && result[finer] === 0 && !existence[finer]) {
			result[finer] = result[coarser];
			implied[finer] = true;
		}
	}

	return { metrics: result, implied };
}

function toPerformanceResponse(
	metrics: TimeframeMetricValues,
	existence: Record<keyof TimeframeMetricValues, boolean>,
	implied: Record<keyof TimeframeMetricValues, boolean>,
): TimeframeMetricResponseValues {
	const response = { ...EMPTY_TIMEFRAME_RESPONSE_METRICS };

	for (const timeframe of TIMEFRAME_ORDER) {
		if (!existence[timeframe] && !implied[timeframe]) {
			continue;
		}

		response[timeframe] = metrics[timeframe] > 0 ? metrics[timeframe] : null;
	}

	return response;
}

function toOverAchievedResponse(
	metrics: TimeframeMetricValues,
	existence: Record<keyof TimeframeMetricValues, boolean>,
): TimeframeMetricResponseValues {
	const response = { ...EMPTY_TIMEFRAME_RESPONSE_METRICS };

	for (const timeframe of TIMEFRAME_ORDER) {
		if (!existence[timeframe]) {
			continue;
		}

		response[timeframe] = metrics[timeframe] > 0 ? metrics[timeframe] : null;
	}

	return response;
}

export function buildPerformanceByTimeframe(
	anchor: Expectation,
	allExpectations: Expectation[],
	achievementsByExpectationId?: ExpectationBranchAchievementContext,
): TimeframeMetricResponseValues {
	const metrics = { ...EMPTY_TIMEFRAME_METRICS };
	const existence = buildTimeframeExistence(anchor, allExpectations);

	for (const timeframe of ROLLUP_TIMEFRAMES) {
		metrics[timeframe] = getPerformanceForTimeframe(
			anchor,
			timeframe,
			allExpectations,
			achievementsByExpectationId,
		);
	}

	const { metrics: impliedMetrics, implied } = applyTimeframeMetricImplication(
		metrics,
		existence,
	);

	return toPerformanceResponse(impliedMetrics, existence, implied);
}

export function buildOverAchievedValues(
	anchor: Expectation,
	allExpectations: Expectation[],
	achievementsByExpectationId?: ExpectationBranchAchievementContext,
): TimeframeMetricResponseValues {
	const metrics = { ...EMPTY_TIMEFRAME_METRICS };
	const existence = buildTimeframeExistence(anchor, allExpectations);

	for (const timeframe of ROLLUP_TIMEFRAMES) {
		metrics[timeframe] = getOverAchievementForTimeframe(
			anchor,
			timeframe,
			allExpectations,
			achievementsByExpectationId,
		);
	}

	return toOverAchievedResponse(metrics, existence);
}

const TIMEFRAME_TO_METRIC_KEY: Partial<
	Record<EPlanTimeframe, keyof TimeframeMetricValues>
> = {
	[EPlanTimeframe.WEEKLY]: "weekly",
	[EPlanTimeframe.MONTHLY]: "monthly",
	[EPlanTimeframe.QUARTERLY]: "quarterly",
	[EPlanTimeframe.YEARLY]: "yearly",
};

export function getPerformanceForOwnTimeframe(
	expectation: Expectation,
	performanceByTimeframe: TimeframeMetricResponseValues,
): number | null {
	const key = TIMEFRAME_TO_METRIC_KEY[expectation.timeframe];
	if (key) {
		const value = performanceByTimeframe[key];
		if (value != null) {
			return value;
		}
	}

	const direct = getExpectationPerformance(expectation);
	return direct > 0 ? direct : null;
}
