import { Expectation } from "@/so/entities/performance/okr/expectation.entity";
import { EPlanTimeframe } from "@/so/utils/enums/performance/plan.enum";
import {
	assertAchievementPeriodActive,
	capContribution,
	getPerformanceMultiple,
	needsOverachievementRemark,
	wouldContainerExceedAfterAdd,
} from "./achievement-validation.util";
import {
	buildOverAchievedValues,
	buildPerformanceByTimeframe,
	getContainerOverAchievement,
	getExpectationPerformance,
	getOverAchievedValue,
} from "./expectation-performance.util";

describe("achievement-validation.util", () => {
	describe("capContribution", () => {
		it("returns current when below expected", () => {
			expect(capContribution(8, 10)).toBe(8);
		});

		it("caps current at expected when over target", () => {
			expect(capContribution(11, 10)).toBe(10);
		});

		it("returns current when expected is zero", () => {
			expect(capContribution(5, 0)).toBe(5);
		});
	});

	describe("getPerformanceMultiple", () => {
		it("caps performance at 1 when over target", () => {
			expect(getPerformanceMultiple(11, 10)).toBe(1);
		});

		it("returns ratio below target", () => {
			expect(getPerformanceMultiple(6, 10)).toBe(0.6);
		});
	});

	describe("container remark rules", () => {
		const monthly: Expectation = {
			id: "monthly",
			parentId: "yearly",
			timeframe: EPlanTimeframe.MONTHLY,
			expectedValue: 9,
			currentValue: 8,
		} as Expectation;

		const week1: Expectation = {
			id: "week1",
			parentId: "monthly",
			timeframe: EPlanTimeframe.WEEKLY,
			expectedValue: 5,
			currentValue: 5,
			overachievementRemark: "",
		} as Expectation;

		const week2: Expectation = {
			id: "week2",
			parentId: "monthly",
			timeframe: EPlanTimeframe.WEEKLY,
			expectedValue: 5,
			currentValue: 4,
			overachievementRemark: "",
		} as Expectation;

		const branch = [monthly, week1, week2];

		it("does not require remark when weekly exceeds but monthly container does not", () => {
			expect(wouldContainerExceedAfterAdd(week1, 1, branch)).toBe(false);
			expect(needsOverachievementRemark(week1, 1, branch)).toBe(false);
		});

		it("requires remark when container would exceed after add", () => {
			expect(wouldContainerExceedAfterAdd(week2, 1, branch)).toBe(true);
			expect(needsOverachievementRemark(week2, 1, branch)).toBe(true);
		});
	});

	describe("achievement period guard", () => {
		it("rejects achievements after the expectation period ends", () => {
			expect(() =>
				assertAchievementPeriodActive(
					{ endDate: new Date("2018-01-01") } as Expectation,
					new Date("2018-02-01"),
				),
			).toThrow(
				"Achievements cannot be posted after the expectation period ends",
			);
		});
	});
});

describe("expectation-performance.util", () => {
	const yearly: Expectation = {
		id: "yearly",
		detailTaskId: "task",
		detailTaskParticipantId: "participant",
		parentId: null,
		timeframe: EPlanTimeframe.YEARLY,
		year: 2018,
		expectedValue: 100,
		currentValue: 60,
		endDate: new Date("2018-12-31"),
	} as Expectation;

	const juneMonthly: Expectation = {
		id: "june",
		detailTaskId: "task",
		detailTaskParticipantId: "participant",
		parentId: "yearly",
		timeframe: EPlanTimeframe.MONTHLY,
		year: 2018,
		month: 6,
		expectedValue: 10,
		currentValue: 11,
		endDate: new Date("2018-06-30"),
	} as Expectation;

	const allExpectations = [yearly, juneMonthly];

	it("computes capped monthly performance at 1 for over-achieved leaf", () => {
		expect(getExpectationPerformance(juneMonthly)).toBe(1);
	});

	it("computes raw monthly over-achievement value on leaf", () => {
		expect(getOverAchievedValue(juneMonthly)).toBe(1);
	});

	it("does not mark yearly as over-achieved when capped YTD total is below target", () => {
		const overAchievedValues = buildOverAchievedValues(
			juneMonthly,
			allExpectations,
		);
		expect(overAchievedValues.monthly).toBe(1);
		expect(overAchievedValues.yearly).toBeNull();
	});

	it("does not mark monthly as over when capped target is not yet met", () => {
		const week1: Expectation = {
			id: "w1",
			parentId: "june",
			timeframe: EPlanTimeframe.WEEKLY,
			expectedValue: 3,
			currentValue: 5,
			endDate: new Date("2018-06-07"),
		} as Expectation;
		const juneWithWeeks = {
			...juneMonthly,
			currentValue: 3,
		} as Expectation;
		const tree = [yearly, juneWithWeeks, week1];

		const overAchievedValues = buildOverAchievedValues(juneWithWeeks, tree);
		expect(overAchievedValues.weekly).toBe(2);
		expect(overAchievedValues.monthly).toBeNull();
	});

	it("reports monthly over as raw excess once capped target is met", () => {
		const week1: Expectation = {
			id: "w1",
			parentId: "june",
			timeframe: EPlanTimeframe.WEEKLY,
			expectedValue: 3,
			currentValue: 5,
			endDate: new Date("2018-06-07"),
		} as Expectation;
		const week2: Expectation = {
			id: "w2",
			parentId: "june",
			timeframe: EPlanTimeframe.WEEKLY,
			expectedValue: 3,
			currentValue: 4,
			endDate: new Date("2018-06-14"),
		} as Expectation;
		const week3: Expectation = {
			id: "w3",
			parentId: "june",
			timeframe: EPlanTimeframe.WEEKLY,
			expectedValue: 3,
			currentValue: 3,
			endDate: new Date("2018-06-21"),
		} as Expectation;
		const week4: Expectation = {
			id: "w4",
			parentId: "june",
			timeframe: EPlanTimeframe.WEEKLY,
			expectedValue: 1,
			currentValue: 2,
			endDate: new Date("2018-06-28"),
		} as Expectation;
		const juneWithWeeks = {
			...juneMonthly,
			currentValue: 10,
		} as Expectation;
		const tree = [yearly, juneWithWeeks, week1, week2, week3, week4];

		const overAchievedValues = buildOverAchievedValues(juneWithWeeks, tree);
		expect(overAchievedValues.weekly).toBe(4);
		expect(overAchievedValues.monthly).toBe(4);
		expect(overAchievedValues.yearly).toBeNull();

		const performanceByTimeframe = buildPerformanceByTimeframe(
			juneWithWeeks,
			tree,
		);
		expect(performanceByTimeframe.monthly).toBe(1);
		expect(performanceByTimeframe.weekly).toBe(1);
	});

	it("computes yearly performance from YTD capped rollup", () => {
		const performanceByTimeframe = buildPerformanceByTimeframe(
			juneMonthly,
			allExpectations,
		);
		expect(performanceByTimeframe.monthly).toBe(1);
		expect(performanceByTimeframe.yearly).toBe(0.1);
	});

	it("does not mark yearly as over until capped YTD target is met", () => {
		expect(
			getContainerOverAchievement(yearly, allExpectations, juneMonthly),
		).toBe(0);
	});

	it("does not imply monthly over into weekly slot", () => {
		const week1: Expectation = {
			id: "w1",
			parentId: "june",
			timeframe: EPlanTimeframe.WEEKLY,
			expectedValue: 3,
			currentValue: 3,
			endDate: new Date("2018-06-07"),
		} as Expectation;
		const week2: Expectation = {
			id: "w2",
			parentId: "june",
			timeframe: EPlanTimeframe.WEEKLY,
			expectedValue: 3,
			currentValue: 4,
			endDate: new Date("2018-06-14"),
		} as Expectation;
		const tree = [yearly, juneMonthly, week1, week2];

		const overAchievedValues = buildOverAchievedValues(juneMonthly, tree);
		expect(overAchievedValues.weekly).toBe(1);
		expect(overAchievedValues.monthly).toBeNull();
	});

	it("does not imply yearly performance into weekly when weekly exists at 0", () => {
		const week1: Expectation = {
			id: "w1",
			parentId: "june",
			timeframe: EPlanTimeframe.WEEKLY,
			expectedValue: 5,
			currentValue: 0,
			endDate: new Date("2018-06-07"),
		} as Expectation;
		const tree = [yearly, juneMonthly, week1];

		const performanceByTimeframe = buildPerformanceByTimeframe(
			juneMonthly,
			tree,
		);
		expect(performanceByTimeframe.weekly).toBeNull();
		expect(performanceByTimeframe.monthly).toBeNull();
	});

	it("aggregates weekly performance across weeks in the anchor month", () => {
		const week1: Expectation = {
			id: "w1",
			parentId: "june",
			timeframe: EPlanTimeframe.WEEKLY,
			expectedValue: 5,
			currentValue: 5,
			endDate: new Date("2018-06-07"),
		} as Expectation;
		const week2: Expectation = {
			id: "w2",
			parentId: "june",
			timeframe: EPlanTimeframe.WEEKLY,
			expectedValue: 5,
			currentValue: 2,
			endDate: new Date("2018-06-14"),
		} as Expectation;
		const tree = [yearly, juneMonthly, week1, week2];

		const performanceByTimeframe = buildPerformanceByTimeframe(
			juneMonthly,
			tree,
		);
		expect(performanceByTimeframe.weekly).toBe(0.7);
	});

	it("reports yearly over as raw excess once capped YTD target is met", () => {
		const months = Array.from({ length: 12 }, (_, index) => ({
			id: `m${index + 1}`,
			parentId: "yearly",
			timeframe: EPlanTimeframe.MONTHLY,
			expectedValue: 10,
			currentValue: 11,
			endDate: new Date(`2018-${String(index + 1).padStart(2, "0")}-28`),
		})) as Expectation[];
		const fullYear = [yearly, ...months];

		const overAchievedValues = buildOverAchievedValues(months[11], fullYear);
		expect(overAchievedValues.yearly).toBe(32);

		const performanceByTimeframe = buildPerformanceByTimeframe(
			months[11],
			fullYear,
		);
		expect(performanceByTimeframe.yearly).toBe(1);
	});
});
