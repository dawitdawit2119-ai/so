import { DataSource, Repository } from "typeorm";
import { ReportRepository } from "./report.repository";
import { Position } from "@/so/entities/iam/organization-structure/position.entity";

describe("ReportRepository", () => {
	let dataSource: jest.Mocked<Pick<DataSource, "query">>;
	let positionRepo: jest.Mocked<Pick<Repository<Position>, "findOne">>;
	let repository: ReportRepository;

	beforeEach(() => {
		dataSource = {
			query: jest.fn(),
		};
		positionRepo = {
			findOne: jest.fn(),
		};
		repository = new ReportRepository(
			dataSource as unknown as DataSource,
			positionRepo as unknown as Repository<Position>,
		);
	});

	it("applies optional sector report date filters to the raw query", async () => {
		dataSource.query.mockResolvedValue([]);

		await repository.getSectorRecordReport("sector-id", "unit-id", {
			groupId: "group-id",
			from: "2026-01-01",
			to: "2026-12-31",
		});

		expect(dataSource.query).toHaveBeenCalledWith(
			expect.stringContaining("outgoing_record.created_at >= $4::date"),
			["sector-id", "unit-id", "group-id", "2026-01-01", "2026-12-31"],
		);
		expect(dataSource.query.mock.calls[0][0]).toContain(
			"ii.created_at >= $4::date",
		);
		expect(dataSource.query.mock.calls[0][0]).toContain(
			"created_at < ($5::date + INTERVAL '1 day')",
		);
	});

	it("falls back to the initiator employee position when initiator position is missing", async () => {
		dataSource.query.mockResolvedValue([]);

		await repository.getSectorRecordReport("sector-id", "unit-id", {});

		const sql = dataSource.query.mock.calls[0][0];
		expect(sql).toContain("LEFT JOIN iam.employee_positions initiator_ep");
		expect(sql).toContain(
			"COALESCE(r.initiator_position_id, initiator_ep.position_id) AS position_id",
		);
	});

	it("includes the root sector row only when no group filter is provided", async () => {
		dataSource.query.mockResolvedValue([]);

		await repository.getSectorRecordReport("sector-id", "unit-id", {});

		const sql = dataSource.query.mock.calls[0][0];
		expect(sql).toContain("NULL::uuid AS group_id");
		expect(sql).toContain("WHERE $3::uuid IS NULL");
		expect(dataSource.query).toHaveBeenCalledWith(expect.any(String), [
			"sector-id",
			"unit-id",
			null,
			null,
			null,
		]);
	});

	it("passes the group filter so the root sector row is excluded", async () => {
		dataSource.query.mockResolvedValue([]);

		await repository.getSectorRecordReport("sector-id", "unit-id", {
			groupId: "group-id",
		});

		expect(dataSource.query).toHaveBeenCalledWith(expect.any(String), [
			"sector-id",
			"unit-id",
			"group-id",
			null,
			null,
		]);
	});

	it("looks up the root position for a unit without logging debug output", async () => {
		positionRepo.findOne.mockResolvedValue({ id: "root-position-id" } as any);

		await expect(repository.findRankZeroPositionId("unit-id")).resolves.toBe(
			"root-position-id",
		);

		expect(positionRepo.findOne).toHaveBeenCalledWith({
			where: { unitId: "unit-id", parentPositionId: expect.any(Object) },
			order: { rank: "ASC" },
			select: { id: true },
		});
	});
});
