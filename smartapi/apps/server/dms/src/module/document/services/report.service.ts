import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";

import { Injectable } from "@nestjs/common";

import { AdminDashboardReportQueryDto } from "../dtos/report.dto";

import { ReportRepository } from "../repositories/report.repository";

@Injectable()
export class ReportService {
	constructor(private readonly reportRepository: ReportRepository) {}

	async adminDashboardReport(
		payload: AdminDashboardReportQueryDto,

		user: TCurrentUser,
	) {
		return await this.reportRepository.adminDashboardReport({
			unitId: payload.unitId,

			organizationId: payload.organizationId,

			startDate: payload.startDate ? new Date(payload.startDate) : undefined,

			endDate: payload.endDate ? new Date(payload.endDate) : undefined,
		});
	}

	async myActivityReport(user: TCurrentUser) {
		return await this.reportRepository.myActivityReport(user.id);
	}

	async exportAdminDashboardCsv(
		payload: AdminDashboardReportQueryDto,

		user: TCurrentUser,
	): Promise<string> {
		const data = await this.adminDashboardReport(payload, user);

		return this.buildCsv(data);
	}

	private buildCsv(
		data: Awaited<ReturnType<ReportRepository["adminDashboardReport"]>>,
	): string {
		const rows: string[][] = [];

		rows.push(["Section", "Rank", "Label", "Count / Value"]);

		// Summary

		rows.push(["Summary", "", "Total Documents", String(data.totalDocuments)]);

		// Documents by type (ranked)

		const sortedByType = [...data.documentsGroupedByType].sort(
			(a, b) => b.count - a.count,
		);

		sortedByType.forEach((item, idx) => {
			rows.push([
				"Documents by Type",

				String(idx + 1),

				item.type ?? "Unknown",

				String(item.count),
			]);
		});

		// Top initiators (ranked)

		data.topInitiators.forEach((item, idx) => {
			rows.push([
				"Top Initiators",

				String(idx + 1),

				item.employeeName ?? item.initiatorId,

				String(item.count),
			]);
		});

		// Daily activity (last 5 days)

		data.documentsGroupedByDate.forEach((item, idx) => {
			const dateLabel = item.date
				? new Date(item.date).toISOString().slice(0, 10)
				: "Unknown";

			rows.push([
				"Daily Activity",

				String(idx + 1),

				dateLabel,

				String(item.count),
			]);
		});

		// Organization storage

		if (Array.isArray(data.organizationSizeLimit)) {
			for (const org of data.organizationSizeLimit as Record<
				string,
				unknown
			>[]) {
				const limitGb = (Number(org.storageLimitBytes) / 1073741824).toFixed(2);

				const usedGb = (Number(org.storageUsedBytes) / 1073741824).toFixed(2);

				rows.push([
					"Org Storage Limit",

					"",

					String(org.organizationName ?? org.organizationId ?? ""),

					`${usedGb} GB used / ${limitGb} GB limit`,
				]);
			}
		}

		// Unit storage

		if (Array.isArray(data.unitSizeLimit)) {
			for (const unit of data.unitSizeLimit as Record<string, unknown>[]) {
				const limitGb = (Number(unit.storageLimitBytes) / 1073741824).toFixed(
					2,
				);

				const usedGb = (Number(unit.storageUsedBytes) / 1073741824).toFixed(2);

				rows.push([
					"Unit Storage Limit",

					"",

					String(unit.unitName ?? unit.unitId ?? ""),

					`${usedGb} GB used / ${limitGb} GB limit`,
				]);
			}
		}

		return rows

			.map((r) =>
				r

					.map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`)

					.join(","),
			)

			.join("\r\n");
	}
}
