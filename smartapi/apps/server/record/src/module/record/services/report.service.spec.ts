import { ReportRepository } from "../repositories/report.repository";
import { ReportService } from "./report.service";

describe("ReportService", () => {
	let repository: jest.Mocked<
		Pick<ReportRepository, "findRankZeroPositionId" | "getSectorRecordReport">
	>;
	let service: ReportService;

	beforeEach(() => {
		repository = {
			findRankZeroPositionId: jest.fn(),
			getSectorRecordReport: jest.fn(),
		};
		service = new ReportService(repository as unknown as ReportRepository);
	});

	it("returns sector record report items from the repository", async () => {
		const user = {
			employee: {
				position: { id: "sector-id" },
				unitId: "unit-id",
			},
		} as any;
		const filters = { sectorId: "sector-id", groupId: "group-id" };
		const items = [
			{
				sectorId: "sector-id",
				sectorName: { en: "Sector" },
				groupId: "group-id",
				groupName: { en: "Group" },
				incoming: {
					today: 1,
					thisWeek: 2,
					thisMonth: 3,
					allTime: 4,
				},
				outgoing: {
					today: 5,
					thisWeek: 6,
					thisMonth: 7,
					allTime: 8,
				},
				childrenTotal: {
					incoming: { today: 0, thisWeek: 0, thisMonth: 0, allTime: 0 },
					outgoing: { today: 0, thisWeek: 0, thisMonth: 0, allTime: 0 },
				},
			},
		];
		repository.getSectorRecordReport.mockResolvedValue(items);

		await expect(service.getSectorRecordReport(user, filters)).resolves.toEqual(
			{ items },
		);
		expect(repository.getSectorRecordReport).toHaveBeenCalledWith(
			"sector-id",
			"unit-id",
			filters,
		);
	});

	it("returns unit sector report items from the unit root position", async () => {
		const filters = { groupId: "group-id" };
		const items = [
			{
				sectorId: "sector-id",
				sectorName: { en: "Sector" },
				groupId: "group-id",
				groupName: { en: "Group" },
				incoming: {
					today: 1,
					thisWeek: 2,
					thisMonth: 3,
					allTime: 4,
				},
				outgoing: {
					today: 5,
					thisWeek: 6,
					thisMonth: 7,
					allTime: 8,
				},
				childrenTotal: {
					incoming: { today: 0, thisWeek: 0, thisMonth: 0, allTime: 0 },
					outgoing: { today: 0, thisWeek: 0, thisMonth: 0, allTime: 0 },
				},
			},
		];
		repository.findRankZeroPositionId.mockResolvedValue("sector-id");
		repository.getSectorRecordReport.mockResolvedValue(items);

		await expect(
			service.getSectorRecordReportByUnit("unit-id", filters),
		).resolves.toEqual({ items });
		expect(repository.findRankZeroPositionId).toHaveBeenCalledWith("unit-id");
		expect(repository.getSectorRecordReport).toHaveBeenCalledWith(
			"sector-id",
			"unit-id",
			filters,
		);
	});

	it("returns no unit sector report items when the unit root position is missing", async () => {
		repository.findRankZeroPositionId.mockResolvedValue(null);

		await expect(
			service.getSectorRecordReportByUnit("unit-id", {}),
		).resolves.toEqual({ items: [] });
		expect(repository.getSectorRecordReport).not.toHaveBeenCalled();
	});
});
