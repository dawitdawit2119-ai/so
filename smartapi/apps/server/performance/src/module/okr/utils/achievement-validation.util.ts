import { Expectation } from "@/so/entities/performance/okr/expectation.entity";
import { Achievement } from "@/so/entities/performance/okr/achievement.entity";
import { BadRequestException } from "@nestjs/common";
import {
	buildChildrenByParent,
	getContainerOverAchievement,
	getLeavesInSubtree,
	isExpectationLeaf,
} from "./expectation-performance.util";

export function wouldExceedExpectationTarget(
	expectation: Pick<Expectation, "currentValue" | "expectedValue">,
	addedValue: number,
): boolean {
	if (expectation.expectedValue <= 0) {
		return false;
	}

	return expectation.currentValue + addedValue > expectation.expectedValue;
}

/** Caps a child's contribution when rolling up to a parent expectation. */
export function capContribution(current: number, expected: number): number {
	if (!expected || expected <= 0) {
		return Number(current) || 0;
	}

	return Math.min(Number(current) || 0, expected);
}

/** Excess in a post above target when flagged as transferred work from prior weeks. */
export function computeTransferAmount(
	currentBefore: number,
	expected: number,
	value: number,
	taskTransfer?: boolean,
): number {
	if (!taskTransfer) {
		return 0;
	}

	const remainingToTarget = Math.max(
		0,
		(Number(expected) || 0) - (Number(currentBefore) || 0),
	);
	return Math.max(0, (Number(value) || 0) - remainingToTarget);
}

export function sumTransferAmounts(
	achievements?: Pick<Achievement, "transferAmount">[],
): number {
	if (!achievements?.length) {
		return 0;
	}

	return achievements.reduce(
		(sum, achievement) => sum + (Number(achievement.transferAmount) || 0),
		0,
	);
}

/** Leaf rollup credit: capped target fill plus persisted transfer excess. */
export function getEffectiveContribution(
	expectation: Pick<Expectation, "currentValue" | "expectedValue">,
	transferAmountSum = 0,
): number {
	return (
		capContribution(expectation.currentValue, expectation.expectedValue) +
		(Number(transferAmountSum) || 0)
	);
}

/** Non-transfer over-achievement for display. */
export function getOverAchievedValueWithTransfer(
	expectation: Pick<Expectation, "currentValue" | "expectedValue">,
	transferAmountSum = 0,
): number {
	return Math.max(
		0,
		(Number(expectation.currentValue) || 0) -
			(Number(expectation.expectedValue) || 0) -
			(Number(transferAmountSum) || 0),
	);
}

export type AchievementPostOptions = {
	taskTransfer?: boolean;
	transferAmount?: number;
	existingTransferAmountSum?: number;
	achievementsByExpectationId?: Map<string, Achievement[]>;
};

/** Performance ratio capped at 100% — over-achievement does not increase weight. */
export function getPerformanceMultiple(
	totalCurrent: number,
	totalExpected: number,
): number {
	if (!totalExpected || totalExpected <= 0) {
		return 0;
	}

	const current = Number(totalCurrent) || 0;
	return Math.min(current / totalExpected, 1);
}

export function isExpectationPeriodActive(
	expectation: Pick<Expectation, "endDate">,
	now: Date = new Date(),
): boolean {
	return now.getTime() <= new Date(expectation.endDate).getTime();
}

export function assertAchievementPeriodActive(
	expectation: Pick<Expectation, "endDate">,
	now: Date = new Date(),
) {
	if (!isExpectationPeriodActive(expectation, now)) {
		throw new BadRequestException(
			"Achievements cannot be posted after the expectation period ends",
		);
	}
}

function getRemarkContainer(
	leaf: Expectation,
	allExpectations: Expectation[],
): Expectation {
	let current: Expectation = leaf;
	const byId = new Map(allExpectations.map((exp) => [exp.id, exp]));

	while (current.parentId) {
		const parent = byId.get(current.parentId);
		if (!parent) {
			break;
		}

		if (!isExpectationLeaf(parent, allExpectations)) {
			return parent;
		}

		current = parent;
	}

	return leaf;
}

/** Whether a posted achievement would push the parent container over its capped target. */
export function wouldContainerExceedAfterAdd(
	leaf: Expectation,
	addedValue: number,
	allExpectations: Expectation[],
	postOptions: AchievementPostOptions = {},
): boolean {
	const {
		taskTransfer = false,
		transferAmount = computeTransferAmount(
			leaf.currentValue,
			leaf.expectedValue,
			addedValue,
			taskTransfer,
		),
		existingTransferAmountSum = 0,
		achievementsByExpectationId,
	} = postOptions;

	if (!leaf.parentId) {
		return wouldExceedExpectationTargetWithTransfer(
			leaf,
			addedValue,
			transferAmount,
			existingTransferAmountSum,
		);
	}

	const container = getRemarkContainer(leaf, allExpectations);
	if (isExpectationLeaf(container, allExpectations)) {
		return wouldExceedExpectationTargetWithTransfer(
			leaf,
			addedValue,
			transferAmount,
			existingTransferAmountSum,
		);
	}

	const childrenByParent = buildChildrenByParent(allExpectations);
	const allIds = new Set(allExpectations.map((exp) => exp.id));
	const leaves = getLeavesInSubtree(
		container,
		allExpectations,
		allIds,
		childrenByParent,
	);

	const effectiveTotal = leaves.reduce((sum, branchLeaf) => {
		const current =
			branchLeaf.id === leaf.id
				? (Number(branchLeaf.currentValue) || 0) + addedValue
				: Number(branchLeaf.currentValue) || 0;
		const leafTransferSum =
			branchLeaf.id === leaf.id
				? existingTransferAmountSum + transferAmount
				: sumTransferAmounts(achievementsByExpectationId?.get(branchLeaf.id));
		return (
			sum +
			getEffectiveContribution(
				{ ...branchLeaf, currentValue: current },
				leafTransferSum,
			)
		);
	}, 0);

	const expected = Number(container.expectedValue) || 0;
	return expected > 0 && effectiveTotal > expected;
}

function wouldExceedExpectationTargetWithTransfer(
	expectation: Pick<Expectation, "currentValue" | "expectedValue">,
	addedValue: number,
	transferAmount: number,
	existingTransferAmountSum = 0,
): boolean {
	const expected = Number(expectation.expectedValue) || 0;
	if (expected <= 0) {
		return false;
	}

	const nextCurrent = (Number(expectation.currentValue) || 0) + addedValue;
	const nextTransferSum = existingTransferAmountSum + transferAmount;
	const effective = getEffectiveContribution(
		{ currentValue: nextCurrent, expectedValue: expected },
		nextTransferSum,
	);

	return effective > expected;
}

function getLeafTransferAmountSum(
	expectation: Expectation,
	achievementsByExpectationId?: Map<string, Achievement[]>,
): number {
	return sumTransferAmounts(achievementsByExpectationId?.get(expectation.id));
}

export function isExpectationOverTarget(
	expectation: Pick<
		Expectation,
		"id" | "parentId" | "currentValue" | "expectedValue"
	>,
	allExpectations?: Expectation[],
	achievementsByExpectationId?: Map<string, Achievement[]>,
): boolean {
	if (allExpectations?.length) {
		const asExpectation = expectation as Expectation;

		if (!isExpectationLeaf(asExpectation, allExpectations)) {
			return (
				getContainerOverAchievement(
					asExpectation,
					allExpectations,
					asExpectation,
					achievementsByExpectationId,
				) > 0
			);
		}

		if (expectation.parentId) {
			const container = getRemarkContainer(asExpectation, allExpectations);
			if (!isExpectationLeaf(container, allExpectations)) {
				return (
					getContainerOverAchievement(
						container,
						allExpectations,
						asExpectation,
						achievementsByExpectationId,
					) > 0
				);
			}
		}

		return (
			getOverAchievedValueWithTransfer(
				expectation,
				getLeafTransferAmountSum(asExpectation, achievementsByExpectationId),
			) > 0
		);
	}

	return getOverAchievedValueWithTransfer(expectation, 0) > 0;
}

export function needsOverachievementRemark(
	expectation: Pick<
		Expectation,
		| "id"
		| "parentId"
		| "currentValue"
		| "expectedValue"
		| "overachievementRemark"
	>,
	addedValue: number,
	allExpectations?: Expectation[],
	postOptions: AchievementPostOptions = {},
): boolean {
	const transferAmount =
		postOptions.transferAmount ??
		computeTransferAmount(
			expectation.currentValue,
			expectation.expectedValue,
			addedValue,
			postOptions.taskTransfer,
		);
	const wouldExceed =
		allExpectations?.length && expectation.parentId
			? wouldContainerExceedAfterAdd(
					expectation as Expectation,
					addedValue,
					allExpectations,
					{ ...postOptions, transferAmount },
				)
			: wouldExceedExpectationTargetWithTransfer(
					expectation,
					addedValue,
					transferAmount,
					postOptions.existingTransferAmountSum ?? 0,
				);

	if (!wouldExceed) {
		return false;
	}

	return !expectation.overachievementRemark?.trim();
}

export function assertOverachievementRemark(
	expectation: Pick<
		Expectation,
		| "id"
		| "parentId"
		| "currentValue"
		| "expectedValue"
		| "overachievementRemark"
	>,
	addedValue: number,
	overachievementRemark?: string,
	allExpectations?: Expectation[],
	postOptions: AchievementPostOptions = {},
) {
	if (
		!needsOverachievementRemark(
			expectation,
			addedValue,
			allExpectations,
			postOptions,
		)
	) {
		return;
	}

	if (!overachievementRemark?.trim()) {
		throw new BadRequestException(
			"An overachievement remark is required when achievement exceeds the expectation target",
		);
	}
}

export function assertExpectationOverachievementRemarkUpdate(
	existing: Pick<
		Expectation,
		| "id"
		| "parentId"
		| "currentValue"
		| "expectedValue"
		| "overachievementRemark"
		| "endDate"
	>,
	overachievementRemark: string | undefined,
	allExpectations?: Expectation[],
	achievementsByExpectationId?: Map<string, Achievement[]>,
	now: Date = new Date(),
) {
	if (overachievementRemark === undefined) {
		return;
	}

	if (!isExpectationPeriodActive(existing, now)) {
		throw new BadRequestException(
			"Overachievement remark can only be updated before the expectation period ends",
		);
	}

	const isOverTarget = isExpectationOverTarget(
		existing,
		allExpectations,
		achievementsByExpectationId,
	);
	const hasStoredRemark = Boolean(existing.overachievementRemark?.trim());

	if (!hasStoredRemark && !isOverTarget) {
		throw new BadRequestException(
			"Overachievement remark can only be set after exceeding the expectation target",
		);
	}

	if (!overachievementRemark.trim() && (hasStoredRemark || isOverTarget)) {
		throw new BadRequestException(
			"Overachievement remark cannot be cleared while over the expectation target",
		);
	}
}
