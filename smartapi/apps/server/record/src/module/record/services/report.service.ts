import { Injectable } from "@nestjs/common";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { EIncomingWorkflowStatus } from "@/so/utils/enums/statuses/workflow-status.enum";
import { ReportRepository } from "../repositories/report.repository";
import {
	PositionSectorReportFilters,
	SectorReportFilters,
	SectorReportResponse,
	UnitPositionSectorReportFilters,
	UnitSectorReportFilters,
} from "../dtos/report.dto";

@Injectable()
export class ReportService {
	constructor(private readonly reportRepository: ReportRepository) {}

	async incomingReport(user: TCurrentUser) {
		const incomingReport = await this.reportRepository.incomingReport(user);
		return this.buildTree(incomingReport);
	}

	async getSectorRecordReport(
		user: TCurrentUser,
		filters: SectorReportFilters,
	): Promise<SectorReportResponse> {
		const sectorId = filters.sectorId ?? user.employee.position.id;
		const unitId = user.employee.unitId;
		const items = await this.reportRepository.getSectorRecordReport(
			sectorId,
			unitId,
			filters,
		);
		return { items };
	}

	async getSectorRecordReportByPosition(
		filters: PositionSectorReportFilters,
	): Promise<SectorReportResponse> {
		const items = await this.reportRepository.getSectorRecordReportByPosition(
			filters.positionId,
			{ from: filters.from, to: filters.to },
		);
		return { items };
	}

	async getSectorRecordReportByUnitPosition(
		unitId: string,
		filters: UnitPositionSectorReportFilters,
	): Promise<SectorReportResponse> {
		const positionId =
			await this.reportRepository.findRankZeroPositionId(unitId);
		if (!positionId) return { items: [] };
		const items = await this.reportRepository.getSectorRecordReportByPosition(
			positionId,
			{ from: filters.from, to: filters.to },
		);
		return { items };
	}

	async getSectorRecordReportByUnit(
		unitId: string,
		filters: UnitSectorReportFilters,
	): Promise<SectorReportResponse> {
		const sectorId = await this.reportRepository.findRankZeroPositionId(unitId);
		if (!sectorId) return { items: [] };
		const items =
			await this.reportRepository.getSectorRecordReportByUnitHierarchy(
				sectorId,
				unitId,
				filters,
			);
		return { items };
	}

	private mapStatus(status: EIncomingWorkflowStatus): string {
		switch (status) {
			case EIncomingWorkflowStatus.ACCEPTED:
				return "approved";
			case EIncomingWorkflowStatus.DRAFT:
				return "pending";
			case EIncomingWorkflowStatus.REJECTED:
				return "rejected";
			case EIncomingWorkflowStatus.RE_ASSIGNED:
				return "reassigned";
			case EIncomingWorkflowStatus.REPLIED:
				return "replied";
			default:
				return status;
		}
	}

	private resolveName(name: any): string | null {
		if (!name) return null;
		if (typeof name === "string") return name;
		if (typeof name === "object") return name.en || name.am || null;
		return null;
	}

	private buildTree(rows: any[]) {
		const mapStatus = (status: string) => this.mapStatus(status as any);

		const getSummary = (relevantRows: any[]) => {
			const summary: any = {
				assigned: 0,
				approved: 0,
				pending: 0,
				rejected: 0,
				reassigned: 0,
				replied: 0,
			};
			for (const row of relevantRows) {
				const count = parseInt(row.total, 10) || 0;
				const label = mapStatus(row.status);
				summary.assigned += count;
				if (summary[label] !== undefined) {
					summary[label] += count;
				}
			}
			return summary;
		};

		const build = (currentLevel: number, parentId: string): any => {
			const nextLevel = currentLevel + 1;
			const childRows = rows.filter(
				(r) =>
					parseInt(r.seq, 10) === nextLevel &&
					r.assigner_position_id === parentId,
			);

			if (childRows.length === 0) return {};

			const childrenByAssignee = new Map<string, any[]>();
			for (const row of childRows) {
				const id = row.assigne_position_id;
				if (id) {
					if (!childrenByAssignee.has(id)) childrenByAssignee.set(id, []);
					childrenByAssignee.get(id)!.push(row);
				}
			}

			const children: any = {};
			for (const [id, relevantRows] of childrenByAssignee) {
				const name =
					this.resolveName(relevantRows[0].assignee_employee) ||
					this.resolveName(relevantRows[0].assignee_position) ||
					"Unknown";

				const nodeSummary = getSummary(relevantRows);
				const subChildren = build(nextLevel, id);

				children[name] = {
					...nodeSummary,
					...subChildren,
				};
			}
			return children;
		};

		// 1. Identify all receivers at seq 0 as the roots
		const rootRows = rows.filter((r) => parseInt(r.seq, 10) === 0);
		const rootsByAssignee = new Map<string, any[]>();
		for (const row of rootRows) {
			const id = row.assigne_position_id;
			if (id) {
				if (!rootsByAssignee.has(id)) rootsByAssignee.set(id, []);
				rootsByAssignee.get(id)!.push(row);
			}
		}

		const result: any = {};
		for (const [id, relevantRows] of rootsByAssignee) {
			const name =
				this.resolveName(relevantRows[0].assignee_employee) ||
				this.resolveName(relevantRows[0].assignee_position) ||
				"Unknown";

			result[name] = {
				...getSummary(relevantRows),
				...build(0, id),
			};
		}

		return result;
	}
}
